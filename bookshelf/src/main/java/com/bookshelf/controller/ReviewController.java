package com.bookshelf.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.data.domain.Page;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.RequestBody;

import com.bookshelf.dto.review.CreateReviewRequest;
import com.bookshelf.dto.review.ReviewDTO;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.ReviewService;

import jakarta.validation.Valid;
    @RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(
            ReviewService reviewService
    ) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    public ReviewDTO createReview(
            @AuthenticationPrincipal
            SecurityUser user,

            @Valid
            @RequestBody
            CreateReviewRequest request
    ) {

        return reviewService.createReview(
                user.getUser().getId(),
                request
        );
    }

    @GetMapping("/listing/{listingId}")
    public Page<ReviewDTO> getListingReviews(
            @PathVariable Long listingId,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size
    ) {

        return reviewService.getListingReviews(
                listingId,
                PageRequest.of(page, size)
        );
    }
}
