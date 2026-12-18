package com.restaurant.repository;
import com.restaurant.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    Optional<Favorite> findByUserIdAndMealId(Long userId, Long mealId);
    @EntityGraph(attributePaths = {"meal"})
    Page<Favorite> findByUserId(Long userId, Pageable pageable);
    boolean existsByUserIdAndMealId(Long userId, Long mealId);
}
