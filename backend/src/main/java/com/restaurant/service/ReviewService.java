package com.restaurant.service;

import com.restaurant.dto.common.PageResponse;
import com.restaurant.dto.review.*;
import com.restaurant.entity.*;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MealRepository mealRepository;

    @Transactional
    public ReviewResponse create(ReviewRequest req, Long userId) {
        reviewRepository.findByUserIdAndMealId(userId, req.mealId()).ifPresent(r -> {
            throw new DuplicateResourceException("You already reviewed this meal");
        });
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Meal meal = mealRepository.findById(req.mealId()).orElseThrow(() -> new ResourceNotFoundException("Meal not found"));
        Review r = Review.builder().user(user).meal(meal).rating(req.rating()).comment(req.comment()).build();
        return toResponse(reviewRepository.save(r));
    }

    public PageResponse<ReviewResponse> getByMeal(Long mealId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Review> p = reviewRepository.findByMealId(mealId, pageable);
        return new PageResponse<>(p.getContent().stream().map(this::toResponse).toList(),
                p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages(), p.isLast());
    }

    @Transactional
    public ReviewResponse update(Long id, ReviewRequest req, Long userId) {
        Review r = reviewRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        if (!r.getUser().getId().equals(userId)) throw new UnauthorizedException("Not your review");
        r.setRating(req.rating());
        r.setComment(req.comment());
        return toResponse(reviewRepository.save(r));
    }

    @Transactional
    public void delete(Long id, Long userId, String role) {
        Review r = reviewRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        if (!role.contains("ADMIN") && !r.getUser().getId().equals(userId)) throw new UnauthorizedException("Not your review");
        reviewRepository.delete(r);
    }

    private ReviewResponse toResponse(Review r) {
        return new ReviewResponse(r.getId(), r.getUser().getId(), r.getUser().getName(),
                r.getMeal().getId(), r.getMeal().getName(), r.getRating(), r.getComment(), r.getCreatedAt());
    }
}
