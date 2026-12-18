package com.restaurant.controller;

import com.restaurant.dto.common.ApiResponse;
import com.restaurant.dto.receipt.ReceiptResponse;
import com.restaurant.security.JwtService;
import com.restaurant.service.ReceiptService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/receipts")
@Tag(name = "Receipts")
@RequiredArgsConstructor
public class ReceiptController {

    private final ReceiptService receiptService;
    private final JwtService jwtService;

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<ReceiptResponse>> getByOrder(@PathVariable Long orderId,
            HttpServletRequest http, @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ApiResponse.ok("OK",
                receiptService.getOrCreateByOrderId(orderId, extractUserId(http), user.getAuthorities().toString())));
    }

    @GetMapping("/{receiptCode}")
    public ResponseEntity<ApiResponse<ReceiptResponse>> getByCode(@PathVariable String receiptCode,
            HttpServletRequest http, @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(ApiResponse.ok("OK",
                receiptService.getByCode(receiptCode, extractUserId(http), user.getAuthorities().toString())));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
