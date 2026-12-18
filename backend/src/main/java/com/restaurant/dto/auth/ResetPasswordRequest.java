package com.restaurant.dto.auth;
import com.restaurant.validation.StrongPassword;
import jakarta.validation.constraints.*;
public record ResetPasswordRequest(@NotBlank String token, @NotBlank @StrongPassword String newPassword) {}
