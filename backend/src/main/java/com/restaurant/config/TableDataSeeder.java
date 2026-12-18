package com.restaurant.config;

import com.restaurant.entity.RestaurantTable;
import com.restaurant.repository.TableRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.cache.CacheManager;
import org.springframework.context.event.EventListener;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class TableDataSeeder {

    private final TableRepository tableRepository;
    private final CacheManager cacheManager;

    @EventListener(ApplicationReadyEvent.class)
    @Order(Ordered.LOWEST_PRECEDENCE)
    public void seedTables() {
        List<RestaurantTable> defaultTables = List.of(
                table(1, 2),
                table(2, 2),
                table(3, 4),
                table(4, 4),
                table(5, 4),
                table(6, 6),
                table(7, 6),
                table(8, 8),
                table(9, 8),
                table(10, 10),
                table(11, 2),
                table(12, 2),
                table(13, 4),
                table(14, 4),
                table(15, 4),
                table(16, 6),
                table(17, 6),
                table(18, 8),
                table(19, 8),
                table(20, 10)
        );

        List<RestaurantTable> missingTables = defaultTables.stream()
                .filter(table -> !tableRepository.existsByTableNumber(table.getTableNumber()))
                .toList();

        if (missingTables.isEmpty()) {
            return;
        }

        tableRepository.saveAll(missingTables);
        evictAvailableTablesCache();
        log.info("Seeded {} default restaurant tables", missingTables.size());
    }

    private RestaurantTable table(Integer tableNumber, Integer capacity) {
        return RestaurantTable.builder()
                .tableNumber(tableNumber)
                .capacity(capacity)
                .available(true)
                .build();
    }

    private void evictAvailableTablesCache() {
        var cache = cacheManager.getCache("availableTables");
        if (cache != null) {
            cache.clear();
        }
    }
}
