package com.bookshelf.controller;

import com.bookshelf.dto.book.BookDTO;
import com.bookshelf.dto.response.PageResponse;
import com.bookshelf.service.BookService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.bookshelf.dto.book.CreateBookRequest;
import com.bookshelf.dto.book.ImportBookRequest;
import com.bookshelf.dto.book.UpdateBookRequest;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public PageResponse<BookDTO> listBooks(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        var bookPage = bookService.getBooks(title, author, categoryId, pageable);
        return new PageResponse<>(bookPage.getContent(), bookPage.getNumber(), bookPage.getSize(), bookPage.getTotalElements(), bookPage.getTotalPages());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookDTO> getBook(@PathVariable Long id) {
        return ResponseEntity.ok(bookService.getBook(id));
    }

    @PreAuthorize(
            "hasAnyRole('ADMIN','SELLER')"
    )
    @PostMapping
    public ResponseEntity<BookDTO> createBook(
            @Valid
            @RequestBody
            CreateBookRequest request
    ) {
    
        return ResponseEntity
                .status(201)
                .body(
                        bookService.createBook(
                                request
                        )
                );
    }

    @PreAuthorize(
        "hasAnyRole('ADMIN','SELLER')"
)
@PostMapping("/import")
public ResponseEntity<BookDTO> importBook(
        @Valid
        @RequestBody
        ImportBookRequest request
) {

    return ResponseEntity
            .status(201)
            .body(
                    bookService.importBookByIsbn(
                            request.getIsbn(),
                            request.getCategoryId()
                    )
            );
}

@PutMapping("/{id}")
@PreAuthorize("hasRole('ADMIN')")
public BookDTO updateBook(
        @PathVariable Long id,
        @Valid
        @RequestBody
        UpdateBookRequest request
) {

    return bookService.updateBook(
            id,
            request
    );
}

@DeleteMapping("/{id}")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Void> deleteBook(
        @PathVariable Long id
) {

    bookService.deleteBook(id);

    return ResponseEntity.noContent()
            .build();
}
}
