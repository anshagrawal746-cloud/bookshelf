package com.bookshelf.dto.favorite;

import com.bookshelf.entity.Favorite;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface FavoriteMapper {

    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "listing.id", target = "listingId")
    FavoriteDTO toFavoriteDTO(Favorite favorite);
}
