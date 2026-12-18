package com.restaurant.dto.order;
import com.restaurant.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
public record OrderStatusUpdateRequest(@NotNull OrderStatus status) {}
