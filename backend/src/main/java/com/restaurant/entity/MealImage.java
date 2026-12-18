package com.restaurant.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "meal_images")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MealImage {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "meal_image_seq")
    @SequenceGenerator(name = "meal_image_seq", sequenceName = "meal_image_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meal_id", nullable = false)
    private Meal meal;

    @Column(nullable = false, length = 500)
    private String imageUrl;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isPrimary = false;
}
