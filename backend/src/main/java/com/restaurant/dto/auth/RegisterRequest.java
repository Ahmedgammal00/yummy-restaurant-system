package com.restaurant.dto.auth;
import com.restaurant.validation.StrongPassword;
import jakarta.validation.constraints.*;
public record RegisterRequest(
    @NotBlank @Size(min=2, max=100) String name,
    @NotBlank @Email String email,
    @NotBlank @StrongPassword String password,
    String phone
) {}
