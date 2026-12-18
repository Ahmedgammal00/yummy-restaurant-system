package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.order.*;
import com.restaurant.entity.*;
import com.restaurant.enums.OrderStatus;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final MealRepository mealRepository;
    private final MealImageRepository mealImageRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    @Transactional
    public OrderResponse placeOrder(OrderRequest req, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = Order.builder()
                .user(user)
                .orderCode(generateTemporaryOrderCode())
                .status(OrderStatus.PENDING)
                .paymentMethod(req.paymentMethod())
                .totalPrice(BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();

        BigDecimal total = BigDecimal.ZERO;
        int totalNumber = 0;
        for (OrderItemRequest itemReq : req.items()) {
            Meal meal = mealRepository.findById(itemReq.mealId())
                    .orElseThrow(() -> new ResourceNotFoundException("Meal not found: " + itemReq.mealId()));
            if (!meal.getAvailable()) throw new BusinessException("Meal not available: " + meal.getName());
            OrderItem item = OrderItem.builder()
                    .order(order).meal(meal)
                    .quantity(itemReq.quantity()).unitPrice(meal.getPrice())
                    .build();
            order.getItems().add(item);
            total = total.add(meal.getPrice().multiply(BigDecimal.valueOf(itemReq.quantity())));
            totalNumber += itemReq.quantity();
        }
        order.setTotalPrice(total);
        order.setTotalNumber(totalNumber);
        Order saved = orderRepository.saveAndFlush(order);
        saved.setOrderCode(generateReadableOrderCode(saved.getId()));
        orderRepository.save(saved);

        notificationService.create(userId, "Order Placed", "Your order " + saved.getOrderCode() + " has been placed.");
        emailService.sendOrderConfirmation(user.getEmail(), user.getName(), saved.getOrderCode());

        return toResponse(saved);
    }

    public PageResponse<OrderResponse> getMyOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> p = orderRepository.findByUserId(userId, pageable);
        return new PageResponse<>(p.getContent().stream().map(this::toResponse).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    public PageResponse<OrderResponse> getAllOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> p = orderRepository.findAll(pageable);
        return new PageResponse<>(p.getContent().stream().map(this::toResponse).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    public OrderResponse getById(Long id, Long userId, String role) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!role.contains("ADMIN") && !role.contains("MANAGER") && !order.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your order");
        return toResponse(order);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatusUpdateRequest req) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        order.setStatus(req.status());
        notificationService.create(order.getUser().getId(), "Order Update",
                "Your order " + order.getOrderCode() + " status: " + req.status());
        return toResponse(orderRepository.save(order));
    }

    @Transactional
    public void cancelOrder(Long id, Long userId) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userId)) throw new UnauthorizedException("Not your order");
        if (order.getStatus() != OrderStatus.PENDING) throw new BusinessException("Can only cancel PENDING orders");
        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
    }

    private String generateTemporaryOrderCode() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 4).toUpperCase();
        return "ORD-" + date + "-" + suffix;
    }

    private String generateReadableOrderCode(Long id) {
        return "Y-" + id;
    }

    private OrderResponse toResponse(Order o) {
        Map<Long, String> imagesByMealId = primaryImagesByMealId(
                o.getItems().stream().map(i -> i.getMeal().getId()).toList()
        );
        var items = o.getItems().stream().map(i -> {
            String img = imagesByMealId.get(i.getMeal().getId());
            BigDecimal subtotal = i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
            return new OrderItemResponse(i.getMeal().getId(), i.getMeal().getName(), img, i.getQuantity(), i.getUnitPrice(), subtotal);
        }).toList();
        return new OrderResponse(o.getId(), o.getOrderCode(), o.getStatus(), o.getTotalPrice(),
                o.getPaymentMethod(), items, o.getCreatedAt());
    }

    private Map<Long, String> primaryImagesByMealId(Collection<Long> mealIds) {
        if (mealIds.isEmpty()) return Map.of();
        Map<Long, String> fallbackImages = new HashMap<>();
        Map<Long, String> primaryImages = new HashMap<>();

        for (MealImage image : mealImageRepository.findByMealIdIn(mealIds)) {
            Long mealId = image.getMeal().getId();
            fallbackImages.putIfAbsent(mealId, image.getImageUrl());
            if (Boolean.TRUE.equals(image.getIsPrimary())) {
                primaryImages.putIfAbsent(mealId, image.getImageUrl());
            }
        }
        fallbackImages.forEach(primaryImages::putIfAbsent);
        return primaryImages;
    }
}
