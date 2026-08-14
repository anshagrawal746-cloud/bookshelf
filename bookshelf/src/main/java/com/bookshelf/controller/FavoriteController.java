package com.bookshelf.controller;

import com.bookshelf.dto.favorite.FavoriteDTO;
import com.bookshelf.dto.response.PageResponse;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.FavoriteService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(
            FavoriteService favoriteService
    ) {
        this.favoriteService = favoriteService;
    }

    @PreAuthorize("hasRole('BUYER')")
    @PostMapping("/{listingId}")
    public ResponseEntity<FavoriteDTO> addFavorite(
            @PathVariable Long listingId,
            @AuthenticationPrincipal SecurityUser user
    ) {

        return ResponseEntity.status(201)
                .body(
                        favoriteService.addFavorite(
                                user.getUser().getId(),
                                listingId
                        )
                );
    }

    @PreAuthorize("hasRole('BUYER')")
    @GetMapping
    public PageResponse<FavoriteDTO> getFavorites(
            @AuthenticationPrincipal SecurityUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {

        Pageable pageable =
                PageRequest.of(page, size);

        var result =
                favoriteService.getFavorites(
                        user.getUser().getId(),
                        pageable
                );

        return new PageResponse<>(
                result.getContent(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    @PreAuthorize("hasRole('BUYER')")
    @DeleteMapping("/{listingId}")
    public ResponseEntity<Void> removeFavorite(
            @PathVariable Long listingId,
            @AuthenticationPrincipal SecurityUser user
    ) {

        favoriteService.removeFavorite(
                user.getUser().getId(),
                listingId
        );

        return ResponseEntity.noContent().build();
    }
}