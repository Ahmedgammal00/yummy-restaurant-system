package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.favorites.FavoriteResponse;
import com.restaurant.security.JwtService;
import com.restaurant.service.FavoriteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/favorites")
@Tag(name = "Favorites")
@PreAuthorize("hasRole('CUSTOMER')")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;
    private final JwtService jwtService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<FavoriteResponse>>> getFavorites(HttpServletRequest http,
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", favoriteService.getFavorites(extractUserId(http), page, size)));
    }

    @PostMapping("/{mealId}")
    public ResponseEntity<ApiResponse<Void>> add(@PathVariable Long mealId, HttpServletRequest http) {
        favoriteService.addFavorite(mealId, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Added to favorites"));
    }

    @DeleteMapping("/{mealId}")
    public ResponseEntity<ApiResponse<Void>> remove(@PathVariable Long mealId, HttpServletRequest http) {
        favoriteService.removeFavorite(mealId, extractUserId(http));
        return ResponseEntity.ok(ApiResponse.ok("Removed from favorites"));
    }

    @GetMapping("/{mealId}/check")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> check(@PathVariable Long mealId, HttpServletRequest http) {
        return ResponseEntity.ok(ApiResponse.ok("OK", favoriteService.checkFavorite(mealId, extractUserId(http))));
    }

    private Long extractUserId(HttpServletRequest req) {
        return jwtService.extractUserId(req.getHeader("Authorization").substring(7));
    }
}
