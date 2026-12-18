package com.restaurant.vm;
import java.math.BigDecimal;
public record TopCustomerVM(Long id, String name, String email, Long totalOrders, BigDecimal totalSpent) {}
