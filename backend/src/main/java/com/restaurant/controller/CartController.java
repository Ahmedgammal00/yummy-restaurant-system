package com.restaurant.controller;

import com.restaurant.dto.cart.*;
import com.restaurant.dto.common.ApiResponse;
import com.restaurant.security.JwtService;
import com.restaurant.service.CartService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
@Tag(name = "Cart")
@PreAuthorize("hasRole('CUSTOMER')")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final JwtService jwtService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok("OK", cartService.getCart(extractUserId(http))));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(@Valid @RequestBody CartItemRequest req, HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok("Item added", cartService.addItem(req, extractUserId(http))));
    }

    @PutMapping("/items/{mealId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(@PathVariable Long mealId,
                                                                 @Valid @RequestBody CartItemRequest req,
                                                                 HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok("Updated", cartService.updateItem(mealId, req, extractUserId(http))));
    }

    @DeleteMapping("/items/{mealId}")
    public ResponseEntity<ApiResponse<Void>> removeItem(@PathVariable Long mealId, HttpServletRequest http) {
        cartService.removeItem(mealId, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Removed"));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(HttpServletRequest http) {
        cartService.clearCart(extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Cart cleared"));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
