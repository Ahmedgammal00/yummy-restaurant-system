package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.review.*;
import com.restaurant.security.JwtService;
import com.restaurant.service.ReviewService;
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
@RequestMapping("/api/v1/reviews")
@Tag(name = "Reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final JwtService jwtService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> create(@Valid @RequestBody ReviewRequest req, HttpServletRequest http) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Review created", reviewService.create(req, extractUserId(http))));
    }

    @GetMapping("/meal/{mealId}")
    public ResponseEntity<ApiResponse<PageResponse<ReviewResponse>>> byMeal(@PathVariable Long mealId,
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", reviewService.getByMeal(mealId, page, size)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> update(@PathVariable Long id, @Valid @RequestBody ReviewRequest req,
                                                               HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok("Updated", reviewService.update(id, req, extractUserId(http))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id, HttpServletRequest http,
                                                     @AuthenticationPrincipal UserDetails user) {
        reviewService.delete(id, extractUserId(http), user.getAuthorities().toString());
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
