package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.meal.*;
import com.restaurant.entity.*;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MealService {

    private final MealRepository mealRepository;
    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    @Cacheable(value = "meals", key = "'page-' + #page + '-' + #size")
    @Transactional(readOnly = true)
    public PageResponse<MealResponse> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Meal> p = mealRepository.findAll(pageable);
        return toPage(p);
    }

    @Cacheable(value = "meal", key = "#id")
    @Transactional(readOnly = true)
    public MealResponse getById(Long id) {
        return toResponse(findMeal(id));
    }

    @Transactional(readOnly = true)
    public PageResponse<MealResponse> search(MealSearchRequest req, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Specification<Meal> spec = buildSpec(req);
        return toPage(mealRepository.findAll(spec, pageable));
    }

    @Transactional
    @CacheEvict(value = {"meals", "meal"}, allEntries = true)
    public MealResponse create(MealRequest req) {
        Category cat = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Meal meal = Meal.builder()
                .category(cat).name(req.name()).description(req.description())
                .price(req.price()).available(req.available() != null ? req.available() : true)
                .images(new ArrayList<>())
                .build();
        meal = mealRepository.save(meal);
        if (req.imageUrl() != null && !req.imageUrl().isBlank()) {
            MealImage img = MealImage.builder()
                    .meal(meal)
                    .imageUrl(req.imageUrl())
                    .isPrimary(true)
                    .build();

            meal.getImages().add(img);
            meal = mealRepository.save(meal);
        }
        return toResponse(meal);
    }

    @Transactional
    @CachePut(value = "meal", key = "#id")
    @CacheEvict(value = "meals", allEntries = true)
    public MealResponse update(Long id, MealRequest req) {
        Meal meal = findMeal(id);
        Category cat = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        meal.setCategory(cat);
        meal.setName(req.name());
        meal.setDescription(req.description());
        meal.setPrice(req.price());
        if (req.available() != null) meal.setAvailable(req.available());
        return toResponse(mealRepository.save(meal));
    }

    @Transactional
    @CacheEvict(value = {"meals", "meal"}, allEntries = true)
    public void delete(Long id) {
        Meal meal = findMeal(id);
        meal.setDeleted(true);
        mealRepository.save(meal);
    }

    @Transactional
    @CacheEvict(value = {"meals", "meal"}, allEntries = true)
    public void restore(Long id) {
        mealRepository.findById(id).ifPresent(m -> { m.setDeleted(false); mealRepository.save(m); });
    }

    @Transactional
    @CacheEvict(value = {"meals", "meal"}, allEntries = true)
    public MealResponse addImages(Long mealId, List<MultipartFile> files, boolean firstIsPrimary) {
        Meal meal = findMeal(mealId);
        if (meal.getImages() == null) meal.setImages(new ArrayList<>());
        boolean hasPrimary = meal.getImages().stream().anyMatch(MealImage::getIsPrimary);
        for (int i = 0; i < files.size(); i++) {
            String filename = fileStorageService.store(files.get(i));
            boolean isPrimary = !hasPrimary && i == 0 && firstIsPrimary;
            MealImage img = MealImage.builder().meal(meal).imageUrl(filename).isPrimary(isPrimary).build();
            meal.getImages().add(img);
        }
        return toResponse(mealRepository.save(meal));
    }

    private Meal findMeal(Long id) {
        return mealRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Meal not found: " + id));
    }

    private Specification<Meal> buildSpec(MealSearchRequest req) {
        return (root, query, cb) -> {
            var predicates = new java.util.ArrayList<>();
            if (req.name() != null) predicates.add(cb.like(cb.lower(root.get("name")), "%" + req.name().toLowerCase() + "%"));
            if (req.categoryId() != null) predicates.add(cb.equal(root.get("category").get("id"), req.categoryId()));
            if (req.minPrice() != null) predicates.add(cb.greaterThanOrEqualTo(root.get("price"), req.minPrice()));
            if (req.maxPrice() != null) predicates.add(cb.lessThanOrEqualTo(root.get("price"), req.maxPrice()));
            if (req.available() != null) predicates.add(cb.equal(root.get("available"), req.available()));
            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
    }

    private PageResponse<MealResponse> toPage(Page<Meal> p) {
        return new PageResponse<>(p.getContent().stream().map(this::toResponse).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    public MealResponse toResponse(Meal m) {
        List<MealImage> images = m.getImages() != null ? m.getImages() : List.of();
        List<String> urls = images.stream().map(MealImage::getImageUrl).toList();
        String primary = images.stream().filter(MealImage::getIsPrimary).map(MealImage::getImageUrl).findFirst()
                .orElse(urls.isEmpty() ? null : urls.get(0));
        return new MealResponse(m.getId(), m.getCategory().getId(), m.getCategory().getName(),
                m.getName(), m.getDescription(), m.getPrice(), m.getAvailable(), urls, primary, m.getCreatedAt());
    }
}
