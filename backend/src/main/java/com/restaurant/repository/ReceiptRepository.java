package com.restaurant.repository;
import com.restaurant.entity.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface ReceiptRepository extends JpaRepository<Receipt, Long> {
    Optional<Receipt> findByOrderId(Long orderId);
    Optional<Receipt> findByReceiptCode(String receiptCode);
}
