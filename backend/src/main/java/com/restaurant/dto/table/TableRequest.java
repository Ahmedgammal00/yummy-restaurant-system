package com.restaurant.dto.table;
import jakarta.validation.constraints.*;
public record TableRequest(@NotNull @Min(1) Integer tableNumber, @NotNull @Min(1) Integer capacity, Boolean available) {}
