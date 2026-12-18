package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.meal.*;
import com.restaurant.service.MealService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/v1/meals")
@Tag(name = "Meals")
@RequiredArgsConstructor
public class MealController {

    private final MealService mealService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<MealResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", mealService.getAll(page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MealResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("OK", mealService.getById(id)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<MealResponse>>> search(
            @ModelAttribute MealSearchRequest req,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", mealService.search(req, page, size)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<MealResponse>> create(@Valid @RequestBody MealRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Meal created", mealService.create(req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<MealResponse>> update(@PathVariable Long id, @Valid @RequestBody MealRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Updated", mealService.update(id, req)));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<MealResponse>> uploadImages(
            @PathVariable Long id,
            @RequestParam List<MultipartFile> files,
            @RequestParam(defaultValue = "true") boolean firstIsPrimary) {
        return ResponseEntity.ok(ApiResponse.ok("Images uploaded", mealService.addImages(id, files, firstIsPrimary)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        mealService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }
}
