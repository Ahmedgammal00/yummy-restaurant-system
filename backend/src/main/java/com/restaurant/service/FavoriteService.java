package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.favorites.FavoriteResponse;
import com.restaurant.entity.*;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final MealRepository mealRepository;
    private final MealImageRepository mealImageRepository;

    @Transactional(readOnly = true)
    public PageResponse<FavoriteResponse> getFavorites(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Favorite> p = favoriteRepository.findByUserId(userId, pageable);
        Map<Long, String> imagesByMealId = primaryImagesByMealId(
                p.getContent().stream().map(f -> f.getMeal().getId()).toList()
        );
        return new PageResponse<>(p.getContent().stream().map(f -> toResponse(f, imagesByMealId)).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    @Transactional
    public void addFavorite(Long mealId, Long userId) {
        if (favoriteRepository.existsByUserIdAndMealId(userId, mealId)) return;
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Meal meal = mealRepository.findById(mealId).orElseThrow(() -> new ResourceNotFoundException("Meal not found"));
        favoriteRepository.save(Favorite.builder().user(user).meal(meal).build());
    }

    @Transactional
    public void removeFavorite(Long mealId, Long userId) {
        favoriteRepository.findByUserIdAndMealId(userId, mealId).ifPresent(favoriteRepository::delete);
    }

    public Map<String, Boolean> checkFavorite(Long mealId, Long userId) {
        return Map.of("favorited", favoriteRepository.existsByUserIdAndMealId(userId, mealId));
    }

    private FavoriteResponse toResponse(Favorite f, Map<Long, String> imagesByMealId) {
        String img = imagesByMealId.get(f.getMeal().getId());
        return new FavoriteResponse(f.getMeal().getId(), f.getMeal().getName(), f.getMeal().getPrice(), img, f.getCreatedAt());
    }

    private Map<Long, String> primaryImagesByMealId(Collection<Long> mealIds) {
        if (mealIds.isEmpty()) return Map.of();
        Map<Long, String> fallbackImages = new HashMap<>();
        Map<Long, String> primaryImages = new HashMap<>();

        for (MealImage image : mealImageRepository.findByMealIdIn(mealIds)) {
            Long mealId = image.getMeal().getId();
            fallbackImages.putIfAbsent(mealId, image.getImageUrl());
            if (Boolean.TRUE.equals(image.getIsPrimary())) {
                primaryImages.putIfAbsent(mealId, image.getImageUrl());
            }
        }
        fallbackImages.forEach(primaryImages::putIfAbsent);
        return primaryImages;
    }
}
