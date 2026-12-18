package com.restaurant.dto.category;
import jakarta.validation.constraints.*;
public record CategoryRequest(@NotBlank @Size(min=2,max=100) String name, String description, String imageUrl) {}
