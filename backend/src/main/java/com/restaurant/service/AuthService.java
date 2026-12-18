package com.restaurant.service;

import com.restaurant.dto.auth.*;
import com.restaurant.entity.*;
import com.restaurant.enums.Role;
import com.restaurant.exception.*;
import com.restaurant.repository.*;
import com.restaurant.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final EmailService emailService;

    @Value("${app.jwt.refresh-token-expiry}")
    private long refreshTokenExpiry;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email))
            throw new DuplicateResourceException("Email already registered: " + req.email());

        String verToken = UUID.randomUUID().toString();
        User user = User.builder()
                .name(req.name())
                .email(email)
                .password(passwordEncoder.encode(req.password()))
                .phone(req.phone())
                .role(Role.CUSTOMER)
                .emailVerified(false)
                .emailVerificationToken(verToken)
                .build();
        userRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getName(), verToken);
        return generateTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim();
        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        } catch (AuthenticationException e) {
            throw new InvalidTokenException("Invalid email or password. Use your registered email and the exact password.");
        }
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return generateTokens(user);
    }

    @Transactional
    public void logout(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        refreshTokenRepository.deleteByUserId(user.getId());
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest req) {
        RefreshToken rt = refreshTokenRepository.findByToken(req.refreshToken())
                .orElseThrow(() -> new InvalidTokenException("Refresh token not found"));
        if (rt.getExpiresAt().isBefore(LocalDateTime.now())) {
            refreshTokenRepository.delete(rt);
            throw new InvalidTokenException("Refresh token expired");
        }
        refreshTokenRepository.delete(rt);
        return generateTokens(rt.getUser());
    }

    public void verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
                .orElseThrow(() -> new InvalidTokenException("Invalid verification token"));
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        userRepository.save(user);
    }

    public void forgotPassword(ForgotPasswordRequest req) {
        userRepository.findByEmailIgnoreCase(req.email().trim()).ifPresent(user -> {
            String resetToken = UUID.randomUUID().toString();
            user.setPasswordResetToken(resetToken);
            userRepository.save(user);
            emailService.sendPasswordResetEmail(user.getEmail(), user.getName(), resetToken);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByPasswordResetToken(req.token())
                .orElseThrow(() -> new InvalidTokenException("Invalid reset token"));
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        user.setPasswordResetToken(null);
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest req, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!passwordEncoder.matches(req.oldPassword(), user.getPassword()))
            throw new BusinessException("Old password is incorrect");
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    private AuthResponse generateTokens(User user) {
        String accessToken = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        String rawRefreshToken = UUID.randomUUID().toString();
        RefreshToken rt = RefreshToken.builder()
                .user(user)
                .token(rawRefreshToken)
                .expiresAt(LocalDateTime.now().plusSeconds(refreshTokenExpiry / 1000))
                .build();
        refreshTokenRepository.save(rt);
        return new AuthResponse(accessToken, rawRefreshToken, user.getEmail(), user.getName(), user.getRole().name(), user.getId());
    }
}
