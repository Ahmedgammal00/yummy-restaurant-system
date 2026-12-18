package com.restaurant.service;

import com.restaurant.dto.category.*;
import com.restaurant.dto.common.PageResponse;
import com.restaurant.entity.Category;
import com.restaurant.exception.*;
import com.restaurant.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Cacheable(value = "categories", key = "'all'")
    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Cacheable(value = "category", key = "#id")
    public CategoryResponse getById(Long id) {
        return toResponse(find(id));
    }

    @Transactional
    @CacheEvict(value = {"categories", "category"}, allEntries = true)
    public CategoryResponse create(CategoryRequest req) {
        if (categoryRepository.existsByName(req.name()))
            throw new DuplicateResourceException("Category already exists: " + req.name());
        Category c = Category.builder().name(req.name()).description(req.description()).imageUrl(req.imageUrl()).build();
        return toResponse(categoryRepository.save(c));
    }

    @Transactional
    @CachePut(value = "category", key = "#result.id")
    @CacheEvict(value = "categories", allEntries = true)
    public CategoryResponse update(Long id, CategoryRequest req) {
        Category c = find(id);
        c.setName(req.name());
        c.setDescription(req.description());
        c.setImageUrl(req.imageUrl());
        return toResponse(categoryRepository.save(c));
    }

    @Transactional
    @CacheEvict(value = {"categories", "category"}, allEntries = true)
    public void delete(Long id) {
        Category c = find(id);
        c.setDeleted(true);
        categoryRepository.save(c);
    }

    @Transactional
    @CacheEvict(value = {"categories", "category"}, allEntries = true)
    public void restore(Long id) {
        // Use native query to find deleted
        categoryRepository.findById(id).ifPresent(c -> { c.setDeleted(false); categoryRepository.save(c); });
    }

    private Category find(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getImageUrl(), c.getCreatedAt());
    }
}
