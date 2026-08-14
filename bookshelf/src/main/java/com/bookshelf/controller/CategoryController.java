package com.bookshelf.controller;

import com.bookshelf.dto.category.CategoryDTO;
import com.bookshelf.dto.category.CreateCategoryRequest;
import com.bookshelf.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(
            CategoryService categoryService
    ) {
        this.categoryService = categoryService;
    }

    @PreAuthorize(
            "hasRole('ADMIN')"
    )
    @PostMapping
    public ResponseEntity<CategoryDTO> create(
            @Valid
            @RequestBody
            CreateCategoryRequest request
    ) {

        return ResponseEntity
                .status(201)
                .body(
                        categoryService.createCategory(
                                request
                        )
                );
    }

    @PutMapping("/{id}")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<CategoryDTO> update(
        @PathVariable Long id,
        @Valid
        @RequestBody CreateCategoryRequest request
) {

    return ResponseEntity.ok(
            categoryService.updateCategory(
                    id,
                    request
            )
    );
}

@DeleteMapping("/{id}")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Void> delete(
        @PathVariable Long id
) {

    categoryService.deleteCategory(id);

    return ResponseEntity.noContent().build();
}

    @GetMapping
    public ResponseEntity<List<CategoryDTO>> getAll() {

        return ResponseEntity.ok(
                categoryService.getAllCategories()
        );
    }
}