package com.bookshelf.dto.listing;

import com.bookshelf.entity.Listing;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class, uses = {ListingImageMapper.class})
public interface ListingMapper {

    @Mapping(source = "user.id", target = "sellerId")
    @Mapping(source = "user.name", target = "sellerName")
    @Mapping(source = "book.id", target = "bookId")
    @Mapping(source = "book.title", target = "bookTitle")
    @Mapping(source = "images", target = "images")
    ListingDTO toListingDTO(Listing listing);
}
