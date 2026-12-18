package com.restaurant.dto.category;
import java.time.LocalDateTime;
public record CategoryResponse(Long id, String name, String description, String imageUrl, LocalDateTime createdAt) {}
