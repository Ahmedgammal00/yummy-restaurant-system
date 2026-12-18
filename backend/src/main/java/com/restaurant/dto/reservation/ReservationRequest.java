package com.restaurant.dto.reservation;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public record ReservationRequest(@NotNull Long tableId, @NotNull LocalDateTime reservationTime, @NotNull @Min(1) Integer guests) {}
