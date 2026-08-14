package com.bookshelf.dto.cart;

import com.bookshelf.entity.CartItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface CartItemMapper {

    @Mapping(source = "cart.id", target = "cartId")
    @Mapping(source = "listing.id", target = "listingId")
    @Mapping(source = "listing.title", target = "listingTitle")
    @Mapping(source = "listing.price", target = "unitPrice")
    CartItemDTO toCartItemDTO(CartItem cartItem);
}
