package com.restaurant.dto.favorites;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record FavoriteResponse(Long mealId, String mealName, BigDecimal price, String primaryImage, LocalDateTime savedAt) {}
