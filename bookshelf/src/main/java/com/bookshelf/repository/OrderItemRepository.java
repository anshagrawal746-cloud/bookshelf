package com.bookshelf.repository;

import com.bookshelf.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByOrderId(Long orderId);
    @Query("""
    SELECT COUNT(oi) > 0
    FROM OrderItem oi
    WHERE oi.order.user.id = :userId
    AND oi.listing.id = :listingId
    """)
    boolean hasPurchasedListing(
            @Param("userId") Long userId,
            @Param("listingId") Long listingId
    );
}
