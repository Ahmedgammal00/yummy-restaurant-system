package com.restaurant.repository;
import com.restaurant.entity.Reservation;
import com.restaurant.enums.ReservationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Override
    @EntityGraph(attributePaths = {"table", "user"})
    Page<Reservation> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"table", "user"})
    Page<Reservation> findByUserId(Long userId, Pageable pageable);

    @Query(
            value = "select r from Reservation r join fetch r.table join fetch r.user",
            countQuery = "select count(r) from Reservation r"
    )
    Page<Reservation> findAllWithTableAndUser(Pageable pageable);

    @Query(
            value = "select r from Reservation r join fetch r.table join fetch r.user where r.user.id = :userId",
            countQuery = "select count(r) from Reservation r where r.user.id = :userId"
    )
    Page<Reservation> findByUserIdWithTableAndUser(@Param("userId") Long userId, Pageable pageable);

    List<Reservation> findByTableIdAndStatusAndReservationTimeBetween(
        Long tableId, ReservationStatus status, LocalDateTime start, LocalDateTime end);

    List<Reservation> findByTableIdAndStatusInAndReservationTimeBetween(
        Long tableId, List<ReservationStatus> statuses, LocalDateTime start, LocalDateTime end);
}
