package com.restaurant.dto.meal;
import java.math.BigDecimal;
public record MealSearchRequest(String name, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, Boolean available) {}
