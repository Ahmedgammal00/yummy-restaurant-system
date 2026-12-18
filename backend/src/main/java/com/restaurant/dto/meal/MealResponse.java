package com.restaurant.dto.meal;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
public record MealResponse(Long id, Long categoryId, String categoryName, String name,
    String description, BigDecimal price, Boolean available,
    List<String> imageUrls, String primaryImageUrl, LocalDateTime createdAt) {}
