package com.restaurant.dto.receipt;
import com.restaurant.enums.PaymentMethod;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record ReceiptResponse(Long id, String receiptCode, Long orderId, String orderCode, BigDecimal totalAmount, PaymentMethod paymentMethod, LocalDateTime createdAt) {}
