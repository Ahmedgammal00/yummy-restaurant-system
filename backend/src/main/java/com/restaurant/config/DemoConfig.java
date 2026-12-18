package com.restaurant.config;

import com.restaurant.entity.Category;
import com.restaurant.entity.Meal;
import com.restaurant.entity.MealImage;
import com.restaurant.entity.User;
import com.restaurant.enums.Role;
import com.restaurant.repository.CategoryRepository;
import com.restaurant.repository.MealRepository;
import com.restaurant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.security.crypto.password.PasswordEncoder;

import javax.sql.DataSource;
import java.math.BigDecimal;

@Configuration
@Profile("demo")
public class DemoConfig {

    // The demo must never seed a database selected by the Oracle environment variables.
    @Bean
    DataSource demoDataSource() {
        return new DriverManagerDataSource(
                "jdbc:h2:mem:yummy;MODE=Oracle;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE,DAY,MONTH,YEAR", "sa", "");
    }

    @Bean
    ApplicationRunner demoData(CategoryRepository categories, MealRepository meals,
                               UserRepository users, PasswordEncoder encoder,
                               @Value("${YUMMY_DEMO_ADMIN_PASSWORD:}") String password) {
        return args -> {
            if (categories.count() == 0) {
                var starters = categories.save(Category.builder().name("Starters").build());
                var lunch = categories.save(Category.builder().name("Lunch").build());
                var dinner = categories.save(Category.builder().name("Dinner").build());
                meals.saveAll(java.util.List.of(
                        dish(starters, "Chilli tofu", "Sweet peppers, sesame and spring onion.", "8.95", 1),
                        dish(starters, "Garden salad", "Crunchy seasonal vegetables and herbs.", "7.50", 6),
                        dish(lunch, "Roast chicken", "Roast chicken with rice and a side salad.", "13.50", 2),
                        dish(lunch, "Ginger noodles", "Stir-fried noodles with greens and ginger.", "12.95", 3),
                        dish(dinner, "Lemon calamari", "Calamari, fresh herbs and lemon.", "16.95", 4),
                        dish(dinner, "Pepper steak", "Grilled steak with pepper sauce.", "21.50", 5)));
            }
            if (!password.isBlank() && !users.existsByRole(Role.ADMIN)) {
                if (password.length() < 12 || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
                    throw new IllegalArgumentException("Choose a demo password of at least 12 characters and at most 72 bytes.");
                }
                users.save(User.builder().name("Demo manager").email("manager@example.invalid")
                        .role(Role.ADMIN).emailVerified(true).password(encoder.encode(password)).build());
            }
        };
    }

    private Meal dish(Category category, String name, String description, String price, int photo) {
        var meal = Meal.builder().name(name).category(category).description(description)
                .price(new BigDecimal(price)).build();
        meal.getImages().add(MealImage.builder().meal(meal).isPrimary(true)
                .imageUrl("/assets/images/menu/menu-item-" + photo + ".webp").build());
        return meal;
    }
}
