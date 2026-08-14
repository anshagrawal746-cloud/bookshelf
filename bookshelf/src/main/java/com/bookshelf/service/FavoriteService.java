package com.bookshelf.service;

import com.bookshelf.dto.favorite.FavoriteDTO;
import com.bookshelf.dto.favorite.FavoriteMapper;
import com.bookshelf.entity.Favorite;
import com.bookshelf.entity.Listing;
import com.bookshelf.entity.User;
import com.bookshelf.repository.FavoriteRepository;
import com.bookshelf.repository.ListingRepository;
import com.bookshelf.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final FavoriteMapper favoriteMapper;
    private final UserRepository userRepository;
    private final ListingRepository listingRepository;

    public FavoriteService(
            FavoriteRepository favoriteRepository,
            FavoriteMapper favoriteMapper,
            UserRepository userRepository,
            ListingRepository listingRepository
    ) {
        this.favoriteRepository = favoriteRepository;
        this.favoriteMapper = favoriteMapper;
        this.userRepository = userRepository;
        this.listingRepository = listingRepository;
    }

    @Transactional
    public FavoriteDTO addFavorite(
            Long userId,
            Long listingId
    ) {

        favoriteRepository
                .findByUserIdAndListingId(
                        userId,
                        listingId
                )
                .ifPresent(f ->
                {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Already in favorites"
                    );
                });

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "User not found"
                                ));

        Listing listing =
                listingRepository.findById(listingId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Listing not found"
                                ));

        Favorite favorite =
                new Favorite(
                        user,
                        listing
                );

        Favorite saved =
                favoriteRepository.save(
                        favorite
                );

        return favoriteMapper.toFavoriteDTO(
                saved
        );
    }

    @Transactional(readOnly = true)
    public Page<FavoriteDTO> getFavorites(
            Long userId,
            Pageable pageable
    ) {

        return favoriteRepository
                .findByUserId(
                        userId,
                        pageable
                )
                .map(
                        favoriteMapper::toFavoriteDTO
                );
    }

    @Transactional
    public void removeFavorite(
            Long userId,
            Long listingId
    ) {

        favoriteRepository
                .deleteByUserIdAndListingId(
                        userId,
                        listingId
                );
    }
}