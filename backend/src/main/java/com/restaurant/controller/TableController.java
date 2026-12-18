package com.restaurant.controller;

import com.restaurant.dto.common.ApiResponse;
import com.restaurant.dto.table.*;
import com.restaurant.service.TableService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/tables")
@Tag(name = "Tables")
@RequiredArgsConstructor
public class TableController {

    private final TableService tableService;

    @GetMapping("/available")
    public ResponseEntity<ApiResponse<List<TableResponse>>> available(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime reservationTime) {
        return ResponseEntity.ok(ApiResponse.ok("OK", tableService.getAvailable(reservationTime)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<List<TableResponse>>> all() {
        return ResponseEntity.ok(ApiResponse.ok("OK", tableService.getAll()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TableResponse>> create(@Valid @RequestBody TableRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Table created", tableService.create(req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TableResponse>> update(@PathVariable Long id, @Valid @RequestBody TableRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Updated", tableService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        tableService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }
}
