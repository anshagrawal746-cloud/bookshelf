package com.bookshelf.dto.book;

import com.bookshelf.entity.Book;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface BookMapper {

    @Mapping(source = "category.id", target = "categoryId")
    BookDTO toBookDTO(Book book);
}
