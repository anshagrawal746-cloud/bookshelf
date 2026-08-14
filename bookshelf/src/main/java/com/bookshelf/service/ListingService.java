package com.bookshelf.service;

import com.bookshelf.dto.listing.CreateListingRequest;
import com.bookshelf.dto.listing.ListingDTO;
import com.bookshelf.dto.listing.ListingMapper;
import com.bookshelf.dto.listing.UpdateListingRequest;
import com.bookshelf.entity.Book;
import com.bookshelf.entity.Listing;
import com.bookshelf.entity.User;
import com.bookshelf.repository.BookRepository;
import com.bookshelf.repository.ListingRepository;
import com.bookshelf.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ListingService {

    private final ListingRepository listingRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final ListingMapper listingMapper;

    public ListingService(
            ListingRepository listingRepository,
            BookRepository bookRepository,
            UserRepository userRepository,
            ListingMapper listingMapper
    ) {
        this.listingRepository = listingRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.listingMapper = listingMapper;
    }

    @Transactional
    public ListingDTO createListing(
            CreateListingRequest request,
            Authentication authentication
    ) {

        User seller =
                userRepository.findByEmail(
                        authentication.getName()
                ).orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Seller not found"
                        ));

        Book book =
                bookRepository.findById(
                        request.getBookId()
                ).orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Book not found"
                        ));

        Listing listing = new Listing();

        listing.setTitle(request.getTitle());
        listing.setDescription(request.getDescription());
        listing.setPrice(request.getPrice());
        listing.setQuantity(request.getQuantity());
        listing.setCondition(request.getCondition());

        listing.setUser(seller);
        listing.setBook(book);

        Listing saved =
                listingRepository.save(listing);

        return listingMapper.toListingDTO(saved);
    }

    @Transactional(readOnly = true)
    public ListingDTO getListing(Long id) {

        Listing listing =
                listingRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Listing not found"
                                ));

        return listingMapper.toListingDTO(listing);
    }

    @Transactional(readOnly = true)
    public List<ListingDTO> getAllListings() {

        return listingRepository.findAll()
                .stream()
                .map(listingMapper::toListingDTO)
                .toList();
    }

    @Transactional
    public ListingDTO updateListing(
            Long listingId,
            Long userId,
            UpdateListingRequest request
    ) {
    
        Listing listing =
                listingRepository.findById(listingId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Listing not found"
                                ));
    
        if (!listing.getUser().getId().equals(userId)) {
    
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can edit only your listings"
            );
        }
        if(request.getQuantity() == 0){
    listing.setAvailable(false);
}
    
        listing.setTitle(
                request.getTitle()
        );
    
        listing.setDescription(
                request.getDescription()
        );
    
        listing.setPrice(
                request.getPrice()
        );
    
        listing.setQuantity(
                request.getQuantity()
        );
    
        listing.setCondition(
                request.getCondition()
        );
    
        listing.setAvailable(
                request.getAvailable()
        );
    
        return listingMapper.toListingDTO(
                listingRepository.save(listing)
        );
    }

    @Transactional
public void deleteListing(
        Long listingId,
        Long userId
) {

    Listing listing =
            listingRepository.findById(listingId)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Listing not found"
                            ));

    if (!listing.getUser().getId().equals(userId)) {

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You can delete only your listings"
        );
    }

   listing.setAvailable(false);
listing.setQuantity(0);

listingRepository.save(listing);
}

@Transactional(readOnly = true)
public List<ListingDTO> getMyListings(
        Long userId
) {

    return listingRepository
            .findByUserId(userId)
            .stream()
            .map(listingMapper::toListingDTO)
            .toList();
}
}