package com.bookshelf.repository;

import com.bookshelf.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Page<Review> findByListingId(
            Long listingId,
            Pageable pageable
    );

    Page<Review> findByUserId(
            Long userId,
            Pageable pageable
    );

    boolean existsByUserIdAndListingId(
            Long userId,
            Long listingId
    );
}
