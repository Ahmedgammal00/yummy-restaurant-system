package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.entity.*;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.exception.UnauthorizedException;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public void create(Long userId, String title, String message) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Notification n = Notification.builder().user(user).title(title).message(message).isRead(false).build();
        notificationRepository.save(n);
    }

    public PageResponse<com.restaurant.entity.Notification> getMyNotifications(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Notification> p = notificationRepository.findByUserId(userId, pageable);
        return new PageResponse<>(p.getContent(), p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    @Transactional
    public void markRead(Long notifId, Long userId) {
        Notification n = notificationRepository.findById(notifId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUser().getId().equals(userId)) throw new UnauthorizedException("Not your notification");
        n.setIsRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void delete(Long notifId, Long userId) {
        Notification n = notificationRepository.findById(notifId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUser().getId().equals(userId)) throw new UnauthorizedException("Not your notification");
        notificationRepository.delete(n);
    }
}
