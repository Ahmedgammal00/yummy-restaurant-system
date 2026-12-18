package com.restaurant.dto.review;
import java.time.LocalDateTime;
public record ReviewResponse(Long id, Long userId, String userName, Long mealId, String mealName, Integer rating, String comment, LocalDateTime createdAt) {}
