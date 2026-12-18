package com.restaurant.repository;
import com.restaurant.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByMealId(Long mealId, Pageable pageable);
    Optional<Review> findByUserIdAndMealId(Long userId, Long mealId);
}
