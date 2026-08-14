package com.bookshelf.dto.user;

import com.bookshelf.dto.auth.RegisterRequest;
import com.bookshelf.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface UserMapper {

    UserDTO toUserDTO(User user);

    @Mapping(target = "enabled", constant = "true")
    User registerRequestToUser(RegisterRequest request);

    void updateUserFromDto(UserUpdateDTO dto, @MappingTarget User user);
}
