package com.restaurant.dto.order;
import com.restaurant.enums.OrderStatus;
import com.restaurant.enums.PaymentMethod;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
public record OrderResponse(Long id, String orderCode, OrderStatus status, BigDecimal totalPrice,
    PaymentMethod paymentMethod, List<OrderItemResponse> items, LocalDateTime createdAt) {}
