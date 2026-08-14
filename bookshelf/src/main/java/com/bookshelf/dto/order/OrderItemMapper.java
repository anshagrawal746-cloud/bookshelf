package com.bookshelf.dto.order;

import com.bookshelf.entity.OrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface OrderItemMapper {

    @Mapping(source = "order.id", target = "orderId")
    @Mapping(source = "listing.id", target = "listingId")
    @Mapping(source = "listing.title", target = "listingTitle")
    @Mapping(source = "priceAtPurchase", target = "unitPrice")
    OrderItemDTO toOrderItemDTO(OrderItem orderItem);
}
