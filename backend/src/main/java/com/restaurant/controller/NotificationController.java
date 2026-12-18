package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.entity.Notification;
import com.restaurant.security.JwtService;
import com.restaurant.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notifications")
@Tag(name = "Notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final JwtService jwtService;

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<PageResponse<Notification>>> mine(HttpServletRequest http,
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", notificationService.getMyNotifications(extractUserId(http), page, size)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(@PathVariable Long id, HttpServletRequest http) {
        notificationService.markRead(id, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Marked as read"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, HttpServletRequest http) {
        notificationService.delete(id, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
