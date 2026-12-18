package com.restaurant.dto.auth;
import com.restaurant.validation.StrongPassword;
import jakarta.validation.constraints.*;
public record ChangePasswordRequest(@NotBlank String oldPassword, @NotBlank @StrongPassword String newPassword) {}
