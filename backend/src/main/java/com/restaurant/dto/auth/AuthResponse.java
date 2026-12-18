package com.restaurant.dto.auth;
public record AuthResponse(String accessToken, String refreshToken, String email, String name, String role, Long userId) {}
