package com.restaurant.service;

import com.restaurant.dto.receipt.ReceiptResponse;
import com.restaurant.entity.*;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReceiptService {

    private final ReceiptRepository receiptRepository;
    private final OrderRepository orderRepository;

    @Transactional
    public ReceiptResponse getOrCreateByOrderId(Long orderId, Long userId, String role) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!role.contains("ADMIN") && !order.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your order");

        return receiptRepository.findByOrderId(orderId)
                .map(this::toResponse)
                .orElseGet(() -> {
                    Receipt r = Receipt.builder()
                            .order(order)
                            .receiptCode(Receipt.generateCode())
                            .totalAmount(order.getTotalPrice())
                            .paymentMethod(order.getPaymentMethod())
                            .build();
                    return toResponse(receiptRepository.save(r));
                });
    }

    public ReceiptResponse getByCode(String code, Long userId, String role) {
        Receipt r = receiptRepository.findByReceiptCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Receipt not found"));
        if (!role.contains("ADMIN") && !r.getOrder().getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your receipt");
        return toResponse(r);
    }

    private ReceiptResponse toResponse(Receipt r) {
        return new ReceiptResponse(r.getId(), r.getReceiptCode(),
                r.getOrder().getId(), r.getOrder().getOrderCode(),
                r.getTotalAmount(), r.getPaymentMethod(), r.getCreatedAt());
    }
}
