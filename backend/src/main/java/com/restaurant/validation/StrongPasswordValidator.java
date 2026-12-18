package com.restaurant.validation;
import jakarta.validation.*;
public class StrongPasswordValidator implements ConstraintValidator<StrongPassword, String> {
    @Override
    public boolean isValid(String pw, ConstraintValidatorContext ctx) {
        if (pw == null) return false;
        return pw.length() >= 8
            && pw.chars().anyMatch(Character::isUpperCase)
            && pw.chars().anyMatch(Character::isLowerCase)
            && pw.chars().anyMatch(Character::isDigit)
            && pw.chars().anyMatch(c -> !Character.isLetterOrDigit(c));
    }
}
