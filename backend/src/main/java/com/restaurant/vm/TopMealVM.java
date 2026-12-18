package com.restaurant.vm;
import java.math.BigDecimal;
public record TopMealVM(Long id, String name, BigDecimal price, Long totalOrdered, BigDecimal totalRevenue) {}
