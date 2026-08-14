package com.bookshelf.dto.order;

import com.bookshelf.entity.Order;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class, uses = {OrderItemMapper.class})
public interface OrderMapper {

    @Mapping(source = "user.id", target = "buyerId")
    @Mapping(source = "user.name", target = "buyerName")
    OrderDTO toOrderDTO(Order order);
}
