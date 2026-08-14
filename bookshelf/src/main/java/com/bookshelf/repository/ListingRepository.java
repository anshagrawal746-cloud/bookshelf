package com.bookshelf.repository;

import com.bookshelf.entity.Listing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    Page<Listing> findByAvailableTrue(Pageable pageable);

    Page<Listing> findByUserId(Long userId, Pageable pageable);

    Page<Listing> findByBookCategoryId(Long categoryId, Pageable pageable);

    Page<Listing> findByBookAuthorContainingIgnoreCase(String author, Pageable pageable);

    List<Listing> findByBookId(Long bookId);

    List<Listing> findByUserId(Long userId);

    boolean existsByBookId(Long bookId);
}
