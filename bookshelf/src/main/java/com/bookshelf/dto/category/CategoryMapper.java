package com.bookshelf.dto.category;

import com.bookshelf.entity.Category;
import org.mapstruct.Mapper;

@Mapper(config = com.bookshelf.dto.mapper.MapperConfig.class)
public interface CategoryMapper {

    CategoryDTO toCategoryDTO(Category category);
}
