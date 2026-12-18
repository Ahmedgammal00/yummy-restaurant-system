package com.restaurant.dto.order;
import java.math.BigDecimal;
public record OrderItemResponse(Long mealId, String mealName, String primaryImage, Integer quantity, BigDecimal unitPrice, BigDecimal subtotal) {}
