package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.reservation.*;
import com.restaurant.entity.*;
import com.restaurant.enums.ReservationStatus;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final TableRepository tableRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    @Transactional
    public ReservationResponse reserve(ReservationRequest req, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        RestaurantTable table = tableRepository.findById(req.tableId())
                .orElseThrow(() -> new ResourceNotFoundException("Table not found"));
        if (req.guests() > table.getCapacity()) {
            throw new BusinessException("Party exceeds table capacity");
        }
        if (!table.getAvailable()) throw new BusinessException("Table is not available");

        // A pending reservation blocks the table too, so customers cannot
        // double-book the same table for the same time slot.
        var conflicts = reservationRepository.findByTableIdAndStatusInAndReservationTimeBetween(
                req.tableId(), List.of(ReservationStatus.PENDING, ReservationStatus.CONFIRMED),
                req.reservationTime().minusHours(2), req.reservationTime().plusHours(2));
        if (!conflicts.isEmpty()) throw new BusinessException("This table is already reserved for this time slot");

        Reservation r = Reservation.builder()
                .user(user).table(table)
                .reservationTime(req.reservationTime())
                .guests(req.guests())
                .status(ReservationStatus.PENDING)
                .build();
        reservationRepository.save(r);
        notificationService.create(userId, "Reservation", "Reservation for " + req.reservationTime() + " submitted.");
        emailService.sendReservationConfirmation(user.getEmail(), user.getName(), req.reservationTime().toString());
        return toResponse(r);
    }

    public PageResponse<ReservationResponse> getMyReservations(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("reservationTime").descending());
        Page<Reservation> p = reservationRepository.findByUserIdWithTableAndUser(userId, pageable);
        return toPage(p);
    }

    public PageResponse<ReservationResponse> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("reservationTime").descending());
        return toPage(reservationRepository.findAllWithTableAndUser(pageable));
    }

    @Transactional
    public void cancel(Long id, Long userId, String role) {
        Reservation r = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));
        if (!role.contains("ADMIN") && !role.contains("MANAGER") && !r.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your reservation");
        r.setStatus(ReservationStatus.CANCELLED);
        reservationRepository.save(r);
    }

    private PageResponse<ReservationResponse> toPage(Page<Reservation> p) {
        return new PageResponse<>(p.getContent().stream().map(this::toResponse).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    private ReservationResponse toResponse(Reservation r) {
        return new ReservationResponse(r.getId(), r.getTable().getId(), r.getTable().getTableNumber(),
                r.getStatus(), r.getReservationTime(), r.getGuests(), r.getCreatedAt());
    }
}
