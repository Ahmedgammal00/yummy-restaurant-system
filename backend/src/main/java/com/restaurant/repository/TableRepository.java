package com.restaurant.repository;
import com.restaurant.entity.RestaurantTable;
import com.restaurant.enums.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
public interface TableRepository extends JpaRepository<RestaurantTable, Long> {
    List<RestaurantTable> findByAvailableTrue();

    @Query("""
        select t
        from RestaurantTable t
        where t.available = true
          and t.id not in (
              select r.table.id
              from Reservation r
              where r.status in :blockedStatuses
                and r.reservationTime between :start and :end
          )
        order by t.tableNumber
        """)
    List<RestaurantTable> findAvailableForReservationTime(
            @Param("blockedStatuses") List<ReservationStatus> blockedStatuses,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    boolean existsByTableNumber(Integer tableNumber);
}
