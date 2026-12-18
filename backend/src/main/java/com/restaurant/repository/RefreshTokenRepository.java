package com.restaurant.repository;
import com.restaurant.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.transaction.Transactional;
import java.util.Optional;
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);
    @Transactional void deleteByUserId(Long userId);
    @Transactional void deleteByToken(String token);
}
