package com.bookshelf.service;

import com.bookshelf.dto.cart.CartDTO;
import com.bookshelf.dto.cart.CartMapper;
import com.bookshelf.dto.cart.CreateCartItemRequest;
import com.bookshelf.dto.cart.UpdateCartItemRequest;
import com.bookshelf.entity.Cart;
import com.bookshelf.entity.CartItem;
import com.bookshelf.entity.Listing;
import com.bookshelf.entity.User;
import com.bookshelf.repository.CartItemRepository;
import com.bookshelf.repository.CartRepository;
import com.bookshelf.repository.ListingRepository;
import com.bookshelf.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final CartMapper cartMapper;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ListingRepository listingRepository,
            UserRepository userRepository,
            CartMapper cartMapper
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
        this.cartMapper = cartMapper;
    }

    @Transactional
    public CartDTO addItem(
            Long userId,
            CreateCartItemRequest request
    ) {

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "User not found"
                                ));

        Listing listing =
                listingRepository.findById(
                        request.getListingId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Listing not found"
                        ));

        if (!Boolean.TRUE.equals(
                listing.getAvailable()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Listing unavailable"
            );
        }

        if (listing.getUser()
                .getId()
                .equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot add your own listing"
            );
        }

        if (request.getQuantity() >
                listing.getQuantity()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Requested quantity exceeds stock"
            );
        }

        Cart cart =
                cartRepository.findByUserId(
                                userId
                        )
                        .orElseGet(() -> {

                            Cart newCart =
                                    new Cart(user);

                            return cartRepository.save(
                                    newCart
                            );
                        });

        CartItem cartItem =
                cartItemRepository
                        .findByCartIdAndListingId(
                                cart.getId(),
                                listing.getId()
                        )
                        .orElse(null);

        if (cartItem != null) {

            int newQuantity =
                    cartItem.getQuantity()
                            + request.getQuantity();

            if (newQuantity >
                    listing.getQuantity()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Requested quantity exceeds stock"
                );
            }

            cartItem.setQuantity(
                    newQuantity
            );

            cartItemRepository.save(
                    cartItem
            );

        } else {

            cartItem =
                    new CartItem(
                            cart,
                            listing,
                            request.getQuantity()
                    );

            cartItemRepository.save(
                    cartItem
            );
        }

        return buildCartResponse(
                cart.getId()
        );
    }

    @Transactional(readOnly = true)
    public CartDTO getCart(
            Long userId
    ) {

        Cart cart =
                cartRepository.findByUserId(
                                userId
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Cart not found"
                                ));

        return buildCartResponse(
                cart.getId()
        );
    }

    @Transactional
    public CartDTO updateItem(
            Long userId,
            Long itemId,
            UpdateCartItemRequest request
    ) {

        CartItem item =
                cartItemRepository
                        .findByIdAndCartUserId(
                                itemId,
                                userId
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Cart item not found"
                                ));

        if (request.getQuantity() >
                item.getListing()
                        .getQuantity()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Requested quantity exceeds stock"
            );
        }

        item.setQuantity(
                request.getQuantity()
        );

        cartItemRepository.save(
                item
        );

        return buildCartResponse(
                item.getCart().getId()
        );
    }

    @Transactional
    public void removeItem(
            Long userId,
            Long itemId
    ) {

        CartItem item =
                cartItemRepository
                        .findByIdAndCartUserId(
                                itemId,
                                userId
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Cart item not found"
                                ));

        cartItemRepository.delete(
                item
        );
    }

    private CartDTO buildCartResponse(
            Long cartId
    ) {

        Cart cart =
                cartRepository.findById(
                                cartId
                        )
                        .orElseThrow();

        CartDTO dto =
                cartMapper.toCartDTO(
                        cart
                );

        BigDecimal total =
                BigDecimal.ZERO;

        for (CartItem item :
                cart.getItems()) {

            BigDecimal itemTotal =
                    item.getListing()
                            .getPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            item.getQuantity()
                                    )
                            );

            total =
                    total.add(
                            itemTotal
                    );
        }

        dto.setTotalPrice(
                total
        );

        return dto;
    }
}