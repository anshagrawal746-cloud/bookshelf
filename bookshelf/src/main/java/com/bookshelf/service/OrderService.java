package com.bookshelf.service;

import com.bookshelf.dto.order.OrderDTO;
import com.bookshelf.dto.order.OrderMapper;
import com.bookshelf.entity.*;
import com.bookshelf.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartRepository cartRepository,
            ListingRepository listingRepository,
            UserRepository userRepository,
            OrderMapper orderMapper
    ) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Transactional
    public OrderDTO placeOrder(Long userId) {

        Cart cart =
                cartRepository.findByUserId(userId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Cart is empty"
                                ));

        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cart is empty"
            );
        }

        User buyer =
                userRepository.findById(userId)
                        .orElseThrow();

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {

            Listing listing = cartItem.getListing();

            if (!Boolean.TRUE.equals(
                    listing.getAvailable())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Listing unavailable"
                );
            }

            if (cartItem.getQuantity() >
                    listing.getQuantity()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient stock"
                );
            }

            total = total.add(
                    listing.getPrice().multiply(
                            BigDecimal.valueOf(
                                    cartItem.getQuantity()
                            )
                    )
            );
        }

        Order order = new Order();
        order.setUser(buyer);
        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PENDING);

        Order savedOrder =
                orderRepository.save(order);

        for (CartItem cartItem : cart.getItems()) {

            Listing listing =
                    cartItem.getListing();

            OrderItem orderItem =
                    new OrderItem();

            orderItem.setOrder(savedOrder);
            orderItem.setListing(listing);
            orderItem.setQuantity(
                    cartItem.getQuantity()
            );
            orderItem.setPriceAtPurchase(
                    listing.getPrice()
            );

            orderItemRepository.save(
                    orderItem
            );

            listing.setQuantity(
                    listing.getQuantity()
                            - cartItem.getQuantity()
            );

            if (listing.getQuantity() <= 0) {
                listing.setAvailable(false);
            }

            listingRepository.save(
                    listing
            );
        }

        cart.getItems().clear();
        cartRepository.save(cart);

        return orderMapper.toOrderDTO(
                savedOrder
        );
    }

    @Transactional(readOnly = true)
public Page<OrderDTO> getMyOrders(
        Long userId,
        Pageable pageable
) {

    return orderRepository
            .findByUserId(
                    userId,
                    pageable
            )
            .map(orderMapper::toOrderDTO);
}

@Transactional(readOnly = true)
public Page<OrderDTO> getSellerOrders(
        Long sellerId,
        Pageable pageable
) {

    return orderRepository
            .findSellerOrders(
                    sellerId,
                    pageable
            )
            .map(orderMapper::toOrderDTO);
}

@Transactional(readOnly = true)
public Page<OrderDTO> getAllOrders(
        Pageable pageable
) {

    return orderRepository
            .findAll(pageable)
            .map(orderMapper::toOrderDTO);
}

@Transactional
public OrderDTO updateStatus(
        Long orderId,
        OrderStatus status
) {

    Order order =
            orderRepository.findById(
                    orderId
            )
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Order not found"
                    ));

    order.setStatus(status);

    return orderMapper.toOrderDTO(
            orderRepository.save(order)
    );
} 

}