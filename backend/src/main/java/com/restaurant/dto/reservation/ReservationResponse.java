package com.restaurant.dto.reservation;
import com.restaurant.enums.ReservationStatus;
import java.time.LocalDateTime;
public record ReservationResponse(Long id, Long tableId, Integer tableNumber, ReservationStatus status,
    LocalDateTime reservationTime, Integer guests, LocalDateTime createdAt) {}
