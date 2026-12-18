package com.restaurant.vm;
import java.math.BigDecimal;
import java.util.List;
public record DashboardStatsVM(
    Long totalUsers, Long totalOrders, BigDecimal totalRevenue,
    Long totalReservations, Long pendingOrders, BigDecimal todayRevenue,
    List<TopMealVM> topMeals, List<TopCustomerVM> topCustomers
) {}
