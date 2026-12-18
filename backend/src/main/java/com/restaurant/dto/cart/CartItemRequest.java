package com.restaurant.dto.cart;
import jakarta.validation.constraints.*;
public record CartItemRequest(@NotNull Long mealId, @NotNull @Min(1) Integer quantity) {}
