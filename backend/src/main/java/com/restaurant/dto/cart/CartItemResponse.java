package com.restaurant.dto.cart;
import java.math.BigDecimal;
public record CartItemResponse(Long mealId, String mealName, String primaryImage, Integer quantity, BigDecimal unitPrice, BigDecimal subtotal) {}
