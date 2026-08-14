package com.bookshelf.service;

import com.bookshelf.dto.category.CategoryDTO;
import com.bookshelf.dto.category.CategoryMapper;
import com.bookshelf.dto.category.CreateCategoryRequest;
import com.bookshelf.entity.Category;
import com.bookshelf.repository.BookRepository;
import com.bookshelf.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final BookRepository bookRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            CategoryMapper categoryMapper,
            BookRepository bookRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
        this.bookRepository = bookRepository;
    }

    @Transactional
    public CategoryDTO createCategory(
            CreateCategoryRequest request
    ) {

        categoryRepository.findByNameIgnoreCase(
                request.getName()
        ).ifPresent(category -> {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category already exists"
            );
        });

        Category category = new Category();

        category.setName(
                request.getName()
        );

        category.setDescription(
                request.getDescription()
        );

        Category saved =
                categoryRepository.save(category);

        return categoryMapper.toCategoryDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<CategoryDTO> getAllCategories() {

        return categoryRepository.findAll()
                .stream()
                .map(categoryMapper::toCategoryDTO)
                .toList();
    }

    @Transactional
public CategoryDTO updateCategory(
        Long id,
        CreateCategoryRequest request
) {

    Category category = categoryRepository.findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Category not found"
                    ));

    categoryRepository.findByNameIgnoreCase(request.getName())
            .ifPresent(existing -> {

                if (!existing.getId().equals(id)) {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Category already exists"
                    );

                }

            });

    category.setName(request.getName());

    category.setDescription(request.getDescription());

    return categoryMapper.toCategoryDTO(
            categoryRepository.save(category)
    );
}

@Transactional
public void deleteCategory(Long id) {

    Category category = categoryRepository.findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Category not found"
                    ));

    if (bookRepository.existsByCategoryId(id)) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Cannot delete category because books are assigned to it."
        );

    }

    categoryRepository.delete(category);

}
}