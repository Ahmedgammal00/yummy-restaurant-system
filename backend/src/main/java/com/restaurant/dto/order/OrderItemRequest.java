package com.restaurant.dto.order;
import jakarta.validation.constraints.*;
public record OrderItemRequest(@NotNull Long mealId, @NotNull @Min(1) Integer quantity) {}
