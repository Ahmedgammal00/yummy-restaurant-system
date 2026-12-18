package com.restaurant.service;

import com.restaurant.dto.contact.ContactMessageRequest;
import com.restaurant.dto.contact.ContactMessageResponse;
import com.restaurant.dto.common.PageResponse;
import com.restaurant.entity.ContactMessage;
import com.restaurant.repository.ContactMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContactMessageService {

    private final ContactMessageRepository contactMessageRepository;
    private final EmailService emailService;

    @Transactional
    public ContactMessageResponse submit(ContactMessageRequest req) {
        ContactMessage saved = contactMessageRepository.save(ContactMessage.builder()
                .name(req.name().trim())
                .email(req.email().trim().toLowerCase())
                .message(req.message().trim())
                .build());

        emailService.sendContactMessage(saved.getName(), saved.getEmail(), saved.getMessage());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<ContactMessageResponse> getAll(int page, int size) {
        Page<ContactMessage> messages = contactMessageRepository.findAll(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        return new PageResponse<>(
                messages.getContent().stream().map(this::toResponse).toList(),
                messages.getNumber(),
                messages.getSize(),
                messages.getTotalElements(),
                messages.getTotalPages(),
                messages.isLast()
        );
    }

    private ContactMessageResponse toResponse(ContactMessage message) {
        return new ContactMessageResponse(
                message.getId(),
                message.getName(),
                message.getEmail(),
                message.getMessage(),
                message.getCreatedAt()
        );
    }
}
