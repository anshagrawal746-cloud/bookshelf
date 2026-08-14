package com.bookshelf.controller;

import com.bookshelf.dto.listing.CreateListingRequest;
import com.bookshelf.dto.listing.ListingDTO;
import com.bookshelf.dto.listing.UpdateListingRequest;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.ListingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
public class ListingController {

    private final ListingService listingService;

    public ListingController(
            ListingService listingService
    ) {
        this.listingService = listingService;
    }

    @PreAuthorize("hasRole('SELLER')")
    @PostMapping
    public ResponseEntity<ListingDTO> create(
            @Valid @RequestBody CreateListingRequest request,
            Authentication authentication
    ) {

        return ResponseEntity.status(
                HttpStatus.CREATED
        ).body(
                listingService.createListing(
                        request,
                        authentication
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ListingDTO> get(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                listingService.getListing(id)
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SELLER')")
    public ListingDTO updateListing(
            @PathVariable Long id,
    
            @AuthenticationPrincipal
            SecurityUser user,
    
            @Valid
            @RequestBody
            UpdateListingRequest request
    ) {
    
        return listingService.updateListing(
                id,
                user.getUser().getId(),
                request
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<Void> deleteListing(
            @PathVariable Long id,
    
            @AuthenticationPrincipal
            SecurityUser user
    ) {
    
        listingService.deleteListing(
                id,
                user.getUser().getId()
        );
    
        return ResponseEntity.noContent()
                .build();
    }

    @GetMapping("/my")
@PreAuthorize("hasRole('SELLER')")
public ResponseEntity<List<ListingDTO>> getMyListings(

        @AuthenticationPrincipal
        SecurityUser user
) {

    return ResponseEntity.ok(
            listingService.getMyListings(
                    user.getUser().getId()
            )
    );
}

    @GetMapping
    public ResponseEntity<List<ListingDTO>> getAll() {

        return ResponseEntity.ok(
                listingService.getAllListings()
        );
    }
}