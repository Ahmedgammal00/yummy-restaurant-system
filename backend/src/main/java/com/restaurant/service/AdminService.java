package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.user.UserResponse;
import com.restaurant.entity.User;
import com.restaurant.enums.Role;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.*;
import com.restaurant.vm.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;
    private final JdbcTemplate jdbcTemplate;

    @Cacheable(value = "dashboardStats", key = "'overview'")
    public DashboardStatsVM getStats() {
        long totalUsers = userRepository.count();
        long totalOrders = orderRepository.count();
        BigDecimal totalRevenue = orderRepository.sumDeliveredRevenue();
        long totalReservations = reservationRepository.count();
        long pendingOrders = orderRepository.countByStatus(com.restaurant.enums.OrderStatus.PENDING);
        BigDecimal todayRevenue = orderRepository.sumTodayRevenue();

        return new DashboardStatsVM(totalUsers, totalOrders,
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
                totalReservations, pendingOrders,
                todayRevenue != null ? todayRevenue : BigDecimal.ZERO,
                getTopMeals(5), getTopCustomers(5));
    }

    @Cacheable(value = "topMeals", key = "'top-' + #limit")
    public List<TopMealVM> getTopMeals(int limit) {
        String sql = """
            SELECT *
            FROM (
                SELECT m.id, m.name, m.price, COALESCE(SUM(oi.quantity), 0) AS totalOrdered,
                       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS totalRevenue
                FROM meals m LEFT JOIN order_items oi ON oi.meal_id = m.id
                WHERE m.deleted = 0
                GROUP BY m.id, m.name, m.price
                ORDER BY totalOrdered DESC
            )
            WHERE ROWNUM <= ?
            """;
        return jdbcTemplate.query(sql, (rs, i) -> new TopMealVM(
                rs.getLong("id"), rs.getString("name"), rs.getBigDecimal("price"),
                rs.getLong("totalOrdered"), rs.getBigDecimal("totalRevenue")), limit);
    }

    @Cacheable(value = "topCustomers", key = "'top-' + #limit")
    public List<TopCustomerVM> getTopCustomers(int limit) {
        String sql = """
            SELECT *
            FROM (
                SELECT u.id, u.name, u.email, COUNT(o.id) AS totalOrders,
                       COALESCE(SUM(o.total_price), 0) AS totalSpent
                FROM users u LEFT JOIN orders o ON o.user_id = u.id
                WHERE u.deleted = 0
                GROUP BY u.id, u.name, u.email
                ORDER BY totalOrders DESC
            )
            WHERE ROWNUM <= ?
            """;
        return jdbcTemplate.query(sql, (rs, i) -> new TopCustomerVM(
                rs.getLong("id"), rs.getString("name"), rs.getString("email"),
                rs.getLong("totalOrders"), rs.getBigDecimal("totalSpent")), limit);
    }

    public PageResponse<UserResponse> getAllUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        var p = userRepository.findAll(pageable);
        return new PageResponse<>(p.getContent().stream().map(this::toUserResponse).toList(), p.getNumber(), p.getSize(),
                p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    public void assignRole(Long userId, Role role) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setRole(role);
        userRepository.save(user);
    }

    public void restoreUser(Long userId) {
        userRepository.findById(userId).ifPresent(u -> { u.setDeleted(false); userRepository.save(u); });
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getEmailVerified(),
                user.getCreatedAt() != null ? user.getCreatedAt().toString() : null
        );
    }
}
