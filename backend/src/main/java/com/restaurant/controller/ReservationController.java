package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.reservation.*;
import com.restaurant.security.JwtService;
import com.restaurant.service.ReservationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reservations")
@Tag(name = "Reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;
    private final JwtService jwtService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReservationResponse>> reserve(@Valid @RequestBody ReservationRequest req,
                                                                     HttpServletRequest http) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Reservation submitted", reservationService.reserve(req, extractUserId(http))));
    }

    @GetMapping("/my-reservations")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<PageResponse<ReservationResponse>>> mine(HttpServletRequest http,
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", reservationService.getMyReservations(extractUserId(http), page, size)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<ReservationResponse>>> all(
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", reservationService.getAll(page, size)));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancel(@PathVariable Long id, HttpServletRequest http,
                                                     @AuthenticationPrincipal UserDetails user) {
        reservationService.cancel(id, extractUserId(http), user.getAuthorities().toString());
        return ResponseEntity.ok(ApiResponse.ok("Cancelled"));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
