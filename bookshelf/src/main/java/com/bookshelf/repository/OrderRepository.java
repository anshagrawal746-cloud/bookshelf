package com.bookshelf.repository;

import com.bookshelf.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByUserId(Long userId, Pageable pageable);
    @Query("""
    select distinct o
    from Order o
    join o.items oi
    join oi.listing l
    where l.user.id = :sellerId
    """)
    Page<Order> findSellerOrders(
            @Param("sellerId")
            Long sellerId,
            Pageable pageable
    );
}
