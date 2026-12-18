package com.restaurant.validation;
import jakarta.validation.*;
public class PhoneNumberValidator implements ConstraintValidator<PhoneNumber, String> {
    @Override
    public boolean isValid(String phone, ConstraintValidatorContext ctx) {
        if (phone == null || phone.isBlank()) return true; // optional field
        return phone.matches("^(\\+20|0)?1[0125]\\d{8}$") || phone.matches("^\\+?[1-9]\\d{6,14}$");
    }
}
