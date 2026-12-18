package com.restaurant.dto.contact;

import java.time.LocalDateTime;

public record ContactMessageResponse(
        Long id,
        String name,
        String email,
        String message,
        LocalDateTime createdAt
) {}
