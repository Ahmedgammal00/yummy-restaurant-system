package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.order.*;
import com.restaurant.security.JwtService;
import com.restaurant.service.OrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
@Tag(name = "Orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final JwtService jwtService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> place(@Valid @RequestBody OrderRequest req,
                                                             HttpServletRequest http) {
        Long userId = extractUserId(http);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Order placed", orderService.placeOrder(req, userId)));
    }

    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> myOrders(
            HttpServletRequest http,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", orderService.getMyOrders(extractUserId(http), page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getById(@PathVariable Long id,
                                                               HttpServletRequest http,
                                                               @AuthenticationPrincipal UserDetails user) {
        String roles = user.getAuthorities().toString();
        return ResponseEntity.ok(ApiResponse.ok("OK", orderService.getById(id, extractUserId(http), roles)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", orderService.getAllOrders(page, size)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(@PathVariable Long id,
                                                                    @Valid @RequestBody OrderStatusUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated", orderService.updateStatus(id, req)));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Void>> cancel(@PathVariable Long id, HttpServletRequest http) {
        orderService.cancelOrder(id, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled"));
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtService.extractUserId(token);
    }
}
