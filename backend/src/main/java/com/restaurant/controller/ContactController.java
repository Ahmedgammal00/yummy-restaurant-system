package com.restaurant.controller;

import com.restaurant.dto.common.ApiResponse;
import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.contact.ContactMessageRequest;
import com.restaurant.dto.contact.ContactMessageResponse;
import com.restaurant.service.ContactMessageService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/contact")
@Tag(name = "Contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactMessageService contactMessageService;

    @PostMapping("/messages")
    public ResponseEntity<ApiResponse<ContactMessageResponse>> submit(@Valid @RequestBody ContactMessageRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Message sent", contactMessageService.submit(req)));
    }

    @GetMapping("/messages")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<ContactMessageResponse>>> getMessages(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok("OK", contactMessageService.getAll(page, size)));
    }
}
