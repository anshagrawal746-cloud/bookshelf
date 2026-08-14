package com.bookshelf.dto.review;

import com.bookshelf.entity.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface ReviewMapper {

    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "user.name", target = "userName")
    @Mapping(source = "listing.id", target = "listingId")
    ReviewDTO toReviewDTO(Review review);
}
