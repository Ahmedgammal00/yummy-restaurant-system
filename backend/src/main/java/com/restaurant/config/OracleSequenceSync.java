package com.restaurant.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@org.springframework.context.annotation.Profile("!demo")
@Component
@RequiredArgsConstructor
@Slf4j
public class OracleSequenceSync {

    private final JdbcTemplate jdbcTemplate;

    private final List<SequenceMapping> mappings = List.of(
            new SequenceMapping("users", "user_seq"),
            new SequenceMapping("categories", "category_seq"),
            new SequenceMapping("meals", "meal_seq"),
            new SequenceMapping("meal_images", "meal_image_seq"),
            new SequenceMapping("cart", "cart_seq"),
            new SequenceMapping("cart_items", "cart_item_seq"),
            new SequenceMapping("favorites", "favorite_seq"),
            new SequenceMapping("orders", "order_seq"),
            new SequenceMapping("order_items", "order_item_seq"),
            new SequenceMapping("receipts", "receipt_seq"),
            new SequenceMapping("refresh_tokens", "refresh_tokens_seq"),
            new SequenceMapping("reservations", "reservation_seq"),
            new SequenceMapping("reviews", "review_seq"),
            new SequenceMapping("notifications", "notification_seq")
    );

    @EventListener(ApplicationReadyEvent.class)
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public void syncSequences() {
        for (SequenceMapping mapping : mappings) {
            try {
                syncSequence(mapping.tableName(), mapping.sequenceName());
            } catch (Exception e) {
                log.warn("Could not sync Oracle sequence {} for table {}: {}",
                        mapping.sequenceName(), mapping.tableName(), e.getMessage());
            }
        }
    }

    private void syncSequence(String tableName, String sequenceName) {
        Long targetValue = jdbcTemplate.queryForObject(
                "select nvl(max(id), 0) + 1 from " + tableName,
                Long.class
        );
        long target = targetValue != null && targetValue > 0 ? targetValue : 1L;

        Integer sequenceCount = jdbcTemplate.queryForObject(
                "select count(*) from user_sequences where sequence_name = ?",
                Integer.class,
                sequenceName.toUpperCase()
        );

        if (sequenceCount == null || sequenceCount == 0) {
            jdbcTemplate.execute("create sequence " + sequenceName + " start with " + target + " increment by 1 nocache");
            log.info("Created Oracle sequence {} starting at {}", sequenceName, target);
            return;
        }

        Long currentValue = jdbcTemplate.queryForObject("select " + sequenceName + ".nextval from dual", Long.class);
        long current = currentValue != null ? currentValue : 0L;
        if (current >= target) {
            return;
        }

        long increment = target - current;
        jdbcTemplate.execute("alter sequence " + sequenceName + " increment by " + increment);
        jdbcTemplate.queryForObject("select " + sequenceName + ".nextval from dual", Long.class);
        jdbcTemplate.execute("alter sequence " + sequenceName + " increment by 1");
        log.info("Synced Oracle sequence {} to {}", sequenceName, target);
    }

    private record SequenceMapping(String tableName, String sequenceName) {}
}
