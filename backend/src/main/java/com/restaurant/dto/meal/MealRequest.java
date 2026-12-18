package com.restaurant.dto.meal;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record MealRequest(
    @NotNull Long categoryId,
    @NotBlank @Size(min=2,max=200) String name,
    String description,
    @NotNull @DecimalMin("0.0") BigDecimal price,
    Boolean available,
    String imageUrl
) {}
