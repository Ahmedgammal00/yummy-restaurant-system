package com.restaurant.repository;
import com.restaurant.entity.Order;
import com.restaurant.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"items", "items.meal"})
    Page<Order> findByUserId(Long userId, Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"items", "items.meal"})
    Page<Order> findAll(Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"items", "items.meal"})
    Optional<Order> findById(Long id);

    Optional<Order> findByOrderCode(String orderCode);
    long countByStatus(OrderStatus status);
    long count();

    @Query("SELECT COALESCE(SUM(o.totalPrice), 0) FROM RestaurantOrder o WHERE o.status = :status")
    BigDecimal sumRevenueByStatus(@Param("status") OrderStatus status);

    @Query("""
            SELECT COALESCE(SUM(o.totalPrice), 0)
            FROM RestaurantOrder o
            WHERE o.status = :status
              AND o.createdAt >= :start
              AND o.createdAt < :end
            """)
    BigDecimal sumRevenueByStatusAndCreatedAtBetween(
            @Param("status") OrderStatus status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    default BigDecimal sumDeliveredRevenue() {
        return sumRevenueByStatus(OrderStatus.DELIVERED);
    }

    default BigDecimal sumTodayRevenue() {
        LocalDate today = LocalDate.now();
        return sumRevenueByStatusAndCreatedAtBetween(
                OrderStatus.DELIVERED,
                today.atStartOfDay(),
                today.plusDays(1).atStartOfDay());
    }
}
