package com.restaurant.repository;
import com.restaurant.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.transaction.Transactional;
import java.util.Optional;
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCartIdAndMealId(Long cartId, Long mealId);
    @Transactional void deleteByCartId(Long cartId);
}
