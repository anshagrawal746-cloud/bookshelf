package com.bookshelf.controller;

import com.bookshelf.dto.order.OrderDTO;
import com.bookshelf.dto.response.PageResponse;
import com.bookshelf.entity.OrderStatus;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.OrderService;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(
            OrderService orderService
    ) {
        this.orderService = orderService;
    }

    @PostMapping
@PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<OrderDTO> placeOrder(
            @AuthenticationPrincipal
            SecurityUser user
    ) {

        return ResponseEntity
                .status(201)
                .body(
                        orderService.placeOrder(
                                user.getUser().getId()
                        )
                );
    }

    @PreAuthorize("hasRole('BUYER')")
    @GetMapping("/my")
    public PageResponse<OrderDTO> myOrders(
            @AuthenticationPrincipal
            SecurityUser user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
    
        Pageable pageable =
                PageRequest.of(page, size);
    
        var orderPage =
                orderService.getMyOrders(
                        user.getUser().getId(),
                        pageable
                );
    
        return new PageResponse<>(
                orderPage.getContent(),
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages()
        );
    }

    @PreAuthorize("hasRole('SELLER')")
@GetMapping("/seller")
public PageResponse<OrderDTO> sellerOrders(
        @AuthenticationPrincipal
        SecurityUser user,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
) {

    Pageable pageable =
            PageRequest.of(page, size);

    var orderPage =
            orderService.getSellerOrders(
                    user.getUser().getId(),
                    pageable
            );

    return new PageResponse<>(
            orderPage.getContent(),
            orderPage.getNumber(),
            orderPage.getSize(),
            orderPage.getTotalElements(),
            orderPage.getTotalPages()
    );
}  

@PreAuthorize("hasRole('ADMIN')")
@GetMapping("/admin")
public PageResponse<OrderDTO> allOrders(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
) {

    Pageable pageable =
            PageRequest.of(page, size);

    var orderPage =
            orderService.getAllOrders(
                    pageable
            );

    return new PageResponse<>(
            orderPage.getContent(),
            orderPage.getNumber(),
            orderPage.getSize(),
            orderPage.getTotalElements(),
            orderPage.getTotalPages()
    );
}

@PreAuthorize("hasRole('SELLER')")
@PutMapping("/{id}/confirm")
public ResponseEntity<OrderDTO> confirm(
        @PathVariable Long id
) {

    return ResponseEntity.ok(
            orderService.updateStatus(
                    id,
                    OrderStatus.CONFIRMED
            )
    );
}

@PreAuthorize("hasRole('SELLER')")
@PutMapping("/{id}/ship")
public ResponseEntity<OrderDTO> ship(
        @PathVariable Long id
) {

    return ResponseEntity.ok(
            orderService.updateStatus(
                    id,
                    OrderStatus.SHIPPED
            )
    );
}

@PreAuthorize("hasRole('SELLER')")
@PutMapping("/{id}/deliver")
public ResponseEntity<OrderDTO> deliver(
        @PathVariable Long id
) {

    return ResponseEntity.ok(
            orderService.updateStatus(
                    id,
                    OrderStatus.DELIVERED
            )
    );
}

@PreAuthorize("hasRole('ADMIN')")
@PutMapping("/{id}/cancel")
public ResponseEntity<OrderDTO> cancel(
        @PathVariable Long id
) {

    return ResponseEntity.ok(
            orderService.updateStatus(
                    id,
                    OrderStatus.CANCELLED
            )
    );
}

}