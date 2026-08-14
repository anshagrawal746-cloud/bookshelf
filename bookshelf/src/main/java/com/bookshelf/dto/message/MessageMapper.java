package com.bookshelf.dto.message;

import com.bookshelf.entity.Message;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface MessageMapper {

    @Mapping(source = "sender.id", target = "senderId")
    @Mapping(source = "sender.name", target = "senderName")
    @Mapping(source = "receiver.id", target = "receiverId")
    @Mapping(source = "receiver.name", target = "receiverName")
    MessageDTO toMessageDTO(Message message);
}
