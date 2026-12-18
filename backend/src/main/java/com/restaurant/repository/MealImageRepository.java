package com.restaurant.repository;
import com.restaurant.entity.MealImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
public interface MealImageRepository extends JpaRepository<MealImage, Long> {
    List<MealImage> findByMealIdIn(Collection<Long> mealIds);
}
