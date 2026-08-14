package com.bookshelf.service;

import com.bookshelf.dto.review.CreateReviewRequest;
import com.bookshelf.dto.review.ReviewDTO;
import com.bookshelf.dto.review.ReviewMapper;
import com.bookshelf.entity.Listing;
import com.bookshelf.entity.Review;
import com.bookshelf.entity.User;
import com.bookshelf.repository.ListingRepository;
import com.bookshelf.repository.OrderItemRepository;
import com.bookshelf.repository.ReviewRepository;
import com.bookshelf.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final OrderItemRepository orderItemRepository;
    private final ReviewMapper reviewMapper;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            ListingRepository listingRepository,
            OrderItemRepository orderItemRepository,
            ReviewMapper reviewMapper
    ) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.listingRepository = listingRepository;
        this.orderItemRepository = orderItemRepository;
        this.reviewMapper = reviewMapper;
    }

    @Transactional
    public ReviewDTO createReview(
            Long userId,
            CreateReviewRequest request
    ) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        ));

        Listing listing = listingRepository
                .findById(request.getListingId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Listing not found"
                        ));

        if (!orderItemRepository.hasPurchasedListing(
                userId,
                listing.getId()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can review only purchased listings"
            );
        }

        if (reviewRepository.existsByUserIdAndListingId(
                userId,
                listing.getId()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Review already exists"
            );
        }

        Review review = new Review();

        review.setUser(user);
        review.setListing(listing);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review savedReview =
                reviewRepository.save(review);

        return reviewMapper.toReviewDTO(
                savedReview
        );
    }

    public Page<ReviewDTO> getListingReviews(
            Long listingId,
            Pageable pageable
    ) {

        return reviewRepository
                .findByListingId(
                        listingId,
                        pageable
                )
                .map(reviewMapper::toReviewDTO);
    }
}