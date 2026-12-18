package com.restaurant.service;

import com.restaurant.dto.cart.*;
import com.restaurant.entity.*;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final MealRepository mealRepository;
    private final MealImageRepository mealImageRepository;

    @Transactional
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreate(userId);
        return toResponse(cart);
    }

    @Transactional
    public CartResponse addItem(CartItemRequest req, Long userId) {
        Cart cart = getOrCreate(userId);
        Meal meal = mealRepository.findById(req.mealId())
                .orElseThrow(() -> new ResourceNotFoundException("Meal not found"));
        if (!meal.getAvailable()) throw new BusinessException("Meal not available");

        var existingItem = cartItemRepository.findByCartIdAndMealId(cart.getId(), req.mealId());
        CartItem item = existingItem.orElseGet(() -> CartItem.builder().cart(cart).meal(meal).quantity(0).build());
        item.setQuantity(item.getQuantity() + req.quantity());
        cartItemRepository.save(item);
        if (existingItem.isEmpty()) {
            cart.getItems().add(item);
        }
        return toResponse(cart);
    }

    @Transactional
    public CartResponse updateItem(Long mealId, CartItemRequest req, Long userId) {
        Cart cart = getOrCreate(userId);
        CartItem item = cartItemRepository.findByCartIdAndMealId(cart.getId(), mealId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        item.setQuantity(req.quantity());
        cartItemRepository.save(item);
        return toResponse(cart);
    }

    @Transactional
    public void removeItem(Long mealId, Long userId) {
        Cart cart = getOrCreate(userId);
        CartItem item = cartItemRepository.findByCartIdAndMealId(cart.getId(), mealId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreate(userId);
        cartItemRepository.deleteByCartId(cart.getId());
        cart.getItems().clear();
    }

    private Cart getOrCreate(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            return cartRepository.save(Cart.builder().user(user).items(new ArrayList<>()).build());
        });
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItem> cartItems = cart.getItems() != null ? cart.getItems() : List.of();
        Map<Long, String> imagesByMealId = primaryImagesByMealId(
                cartItems.stream().map(i -> i.getMeal().getId()).toList()
        );
        List<CartItemResponse> items = cartItems.stream().map(i -> {
            String img = imagesByMealId.get(i.getMeal().getId());
            BigDecimal subtotal = i.getMeal().getPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
            return new CartItemResponse(i.getMeal().getId(), i.getMeal().getName(), img,
                    i.getQuantity(), i.getMeal().getPrice(), subtotal);
        }).toList();
        BigDecimal total = items.stream().map(CartItemResponse::subtotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartResponse(cart.getId(), items, total);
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
