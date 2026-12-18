package com.restaurant;

import com.restaurant.dto.order.OrderItemRequest;
import com.restaurant.dto.order.OrderRequest;
import com.restaurant.dto.reservation.ReservationRequest;
import com.restaurant.entity.*;
import com.restaurant.enums.PaymentMethod;
import com.restaurant.enums.Role;
import com.restaurant.exception.BusinessException;
import com.restaurant.repository.*;
import com.restaurant.service.OrderService;
import com.restaurant.service.ReservationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(printOnlyOnFailure = false, print = org.springframework.boot.test.autoconfigure.web.servlet.MockMvcPrint.NONE)
@ActiveProfiles("demo")
@Transactional
class RestaurantFlowTest {
    @Autowired OrderService orders;
    @Autowired ReservationService reservations;
    @Autowired MealRepository meals;
    @Autowired CategoryRepository categories;
    @Autowired TableRepository tables;
    @Autowired UserRepository users;
    @Autowired jakarta.validation.Validator validator;
    @Autowired MockMvc http;
    @Autowired ObjectMapper json;
    private Long userId;

    @BeforeEach
    void customer() {
        userId = users.save(User.builder().name("Demo guest").email("guest@example.invalid")
                .password(java.util.UUID.randomUUID().toString()).role(Role.CUSTOMER).build()).getId();
    }

    private Meal dish(boolean available) {
        var category = categories.save(Category.builder().name("Test menu").build());
        return meals.save(Meal.builder().name("Lemon rice").category(category)
                .price(new BigDecimal("17.95")).available(available).build());
    }

    private OrderRequest order(Long mealId, int quantity) {
        return new OrderRequest(List.of(new OrderItemRequest(mealId, quantity)), PaymentMethod.CASH);
    }

    @Test void calculatesTotalFromStoredPrice() {
        var meal = dish(true);
        var placed = orders.placeOrder(order(meal.getId(), 3), userId);
        assertThat(placed.totalPrice()).isEqualByComparingTo("53.85");
        assertThat(placed.orderCode()).isNotBlank();
    }

    @Test void rejectsUnavailableDish() {
        var request = order(dish(false).getId(), 1);
        assertThatThrownBy(() -> orders.placeOrder(request, userId))
                .isInstanceOf(BusinessException.class).hasMessageContaining("not available");
    }

    @Test void validatesNestedOrderQuantities() {
        assertThat(validator.validate(order(5L, 0))).isNotEmpty();
        assertThat(validator.validate(order(5L, 1))).isEmpty();
    }

    private ReservationRequest booking(int guests) {
        var table = tables.save(RestaurantTable.builder().tableNumber(99).capacity(4).available(true).build());
        return new ReservationRequest(table.getId(), LocalDateTime.now().plusDays(2).withNano(0), guests);
    }

    @Test void blocksOverlappingReservations() {
        var slot = booking(4);
        reservations.reserve(slot, userId);
        var later = new ReservationRequest(slot.tableId(), slot.reservationTime().plusHours(1), 2);
        assertThatThrownBy(() -> reservations.reserve(later, userId))
                .isInstanceOf(BusinessException.class).hasMessageContaining("already reserved");
    }

    @Test void checksCapacity() {
        var slot = booking(5);
        assertThatThrownBy(() -> reservations.reserve(slot, userId))
                .isInstanceOf(BusinessException.class).hasMessageContaining("capacity");
    }

    @Test void guestsCanBrowseTheMenu() throws Exception {
        http.perform(get("/api/v1/meals").header("Origin", "http://127.0.0.1:4202"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:4202"))
                .andExpect(jsonPath("$.data.content").isNotEmpty());
    }

    @Test void menuChangesRequireAuthentication() throws Exception {
        http.perform(post("/api/v1/meals").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test void customerCanRegisterAndPlaceAnOrder() throws Exception {
        var signup = java.util.Map.of("name", "Test diner", "email", "diner@example.invalid",
                "password", java.util.UUID.randomUUID().toString() + "Xx5!");
        String body = http.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(signup)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("CUSTOMER"))
                .andReturn().getResponse().getContentAsString();

        String token = json.readTree(body).path("data").path("accessToken").asText();
        var request = order(dish(true).getId(), 2);
        http.perform(post("/api/v1/orders").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.totalPrice").value(35.9));
    }
}
