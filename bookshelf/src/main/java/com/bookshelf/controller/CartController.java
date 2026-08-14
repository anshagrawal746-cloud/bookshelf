package com.bookshelf.controller;

import com.bookshelf.dto.cart.CartDTO;
import com.bookshelf.dto.cart.CreateCartItemRequest;
import com.bookshelf.dto.cart.UpdateCartItemRequest;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@PreAuthorize("hasRole('BUYER')")
public class CartController {

    private final CartService cartService;

    public CartController(
            CartService cartService
    ) {
        this.cartService = cartService;
    }

    @PostMapping("/items")
    public ResponseEntity<CartDTO> addItem(
            @Valid
            @RequestBody
            CreateCartItemRequest request,
            @AuthenticationPrincipal
            SecurityUser user
    ) {

        return ResponseEntity.ok(
                cartService.addItem(
                        user.getUser().getId(),
                        request
                )
        );
    }

    @GetMapping
    public ResponseEntity<CartDTO> getCart(
            @AuthenticationPrincipal
            SecurityUser user
    ) {

        return ResponseEntity.ok(
                cartService.getCart(
                        user.getUser().getId()
                )
        );
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartDTO> updateItem(
            @PathVariable Long itemId,
            @Valid
            @RequestBody
            UpdateCartItemRequest request,
            @AuthenticationPrincipal
            SecurityUser user
    ) {

        return ResponseEntity.ok(
                cartService.updateItem(
                        user.getUser().getId(),
                        itemId,
                        request
                )
        );
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Void> removeItem(
            @PathVariable Long itemId,
            @AuthenticationPrincipal
            SecurityUser user
    ) {

        cartService.removeItem(
                user.getUser().getId(),
                itemId
        );

        return ResponseEntity.noContent().build();
    }
}