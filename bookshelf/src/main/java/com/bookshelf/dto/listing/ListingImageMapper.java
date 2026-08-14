package com.bookshelf.dto.listing;

import com.bookshelf.entity.ListingImage;
import org.mapstruct.Mapper;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface ListingImageMapper {

    ListingImageDTO toListingImageDTO(ListingImage image);
}
