package com.restaurant.controller;

import com.restaurant.dto.common.*;
import com.restaurant.dto.user.UserResponse;
import com.restaurant.enums.Role;
import com.restaurant.service.AdminService;
import com.restaurant.vm.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<DashboardStatsVM>> stats() {
        return ResponseEntity.ok(ApiResponse.ok("OK", adminService.getStats()));
    }

    @GetMapping("/stats/top-meals")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<TopMealVM>>> topMeals(@RequestParam(defaultValue="5") int limit) {
        return ResponseEntity.ok(ApiResponse.ok("OK", adminService.getTopMeals(limit)));
    }

    @GetMapping("/stats/top-customers")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<TopCustomerVM>>> topCustomers(@RequestParam(defaultValue="5") int limit) {
        return ResponseEntity.ok(ApiResponse.ok("OK", adminService.getTopCustomers(limit)));
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> users(
            @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", adminService.getAllUsers(page, size)));
    }

    @PatchMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> assignRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        adminService.assignRole(id, Role.valueOf(body.get("role")));
        return ResponseEntity.ok(ApiResponse.ok("Role assigned"));
    }

    @PatchMapping("/users/{id}/restore")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> restoreUser(@PathVariable Long id) {
        adminService.restoreUser(id);
        return ResponseEntity.ok(ApiResponse.ok("User restored"));
    }
}
