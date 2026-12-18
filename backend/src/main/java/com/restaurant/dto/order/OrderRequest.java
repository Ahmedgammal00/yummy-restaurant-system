package com.restaurant.dto.order;
import com.restaurant.enums.PaymentMethod;
import jakarta.validation.constraints.*;
import java.util.List;
public record OrderRequest(@NotEmpty List<@NotNull @jakarta.validation.Valid OrderItemRequest> items, @NotNull PaymentMethod paymentMethod) {}
