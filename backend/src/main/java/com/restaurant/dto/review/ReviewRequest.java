package com.restaurant.dto.review;
import jakarta.validation.constraints.*;
public record ReviewRequest(@NotNull Long mealId, @NotNull @Min(1) @Max(5) Integer rating, String comment) {}
