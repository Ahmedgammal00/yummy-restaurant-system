package com.restaurant.dto.user;

public record UserResponse(
    Long id,
    String name,
    String email,
    String phone,
    String role,
    Boolean emailVerified,
    String createdAt
) {}
