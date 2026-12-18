package com.restaurant.service;

import com.restaurant.dto.table.*;
import com.restaurant.entity.RestaurantTable;
import com.restaurant.enums.ReservationStatus;
import com.restaurant.exception.*;
import com.restaurant.repository.TableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TableService {

    private final TableRepository tableRepository;

    @Cacheable(value = "availableTables", key = "'available'")
    public List<TableResponse> getAvailable() {
        return tableRepository.findByAvailableTrue().stream().map(this::toResponse).toList();
    }

    public List<TableResponse> getAvailable(LocalDateTime reservationTime) {
        if (reservationTime == null) {
            return getAvailable();
        }
        return tableRepository.findAvailableForReservationTime(
                List.of(ReservationStatus.PENDING, ReservationStatus.CONFIRMED),
                reservationTime.minusHours(2),
                reservationTime.plusHours(2)
        ).stream().map(this::toResponse).toList();
    }

    @Transactional
    @CacheEvict(value = "availableTables", allEntries = true)
    public TableResponse create(TableRequest req) {
        if (tableRepository.existsByTableNumber(req.tableNumber()))
            throw new DuplicateResourceException("Table number already exists");
        RestaurantTable t = RestaurantTable.builder()
                .tableNumber(req.tableNumber()).capacity(req.capacity())
                .available(req.available() != null ? req.available() : true).build();
        return toResponse(tableRepository.save(t));
    }

    @Transactional
    @CacheEvict(value = "availableTables", allEntries = true)
    public TableResponse update(Long id, TableRequest req) {
        RestaurantTable t = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table not found"));
        t.setTableNumber(req.tableNumber());
        t.setCapacity(req.capacity());
        if (req.available() != null) t.setAvailable(req.available());
        return toResponse(tableRepository.save(t));
    }

    @Transactional
    @CacheEvict(value = "availableTables", allEntries = true)
    public void delete(Long id) {
        tableRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Table not found"));
        tableRepository.deleteById(id);
    }

    public List<TableResponse> getAll() {
        return tableRepository.findAll().stream().map(this::toResponse).toList();
    }

    private TableResponse toResponse(RestaurantTable t) {
        return new TableResponse(t.getId(), t.getTableNumber(), t.getCapacity(), t.getAvailable());
    }
}
