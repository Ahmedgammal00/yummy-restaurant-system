package com.restaurant.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail-enabled:true}")
    private boolean mailEnabled;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendVerificationEmail(String to, String name, String token) {
        String link = frontendUrl + "/auth/verify-email?token=" + token;
        send(to, "Verify Your Email", "Hi " + name + ",\n\nPlease verify your email:\n" + link);
    }

    @Async
    public void sendPasswordResetEmail(String to, String name, String token) {
        String link = frontendUrl + "/auth/reset-password?token=" + token;
        send(to, "Reset Your Password", "Hi " + name + ",\n\nReset your password:\n" + link);
    }

    @Async
    public void sendOrderConfirmation(String to, String name, String orderCode) {
        send(to, "Order Confirmed - " + orderCode, "Hi " + name + ",\n\nYour order " + orderCode + " has been placed successfully!");
    }

    @Async
    public void sendReservationConfirmation(String to, String name, String dateTime) {
        send(to, "Reservation Confirmed", "Hi " + name + ",\n\nYour reservation for " + dateTime + " has been confirmed.");
    }

    @Async
    public void sendContactMessage(String name, String email, String message) {
        String body = """
                New contact message from the restaurant website.

                Name: %s
                Email: %s

                Message:
                %s
                """.formatted(name, email, message);

        send(fromEmail, "New Contact Message - " + name, body);
    }

    private void send(String to, String subject, String body) {
        if (!mailEnabled) return;
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
