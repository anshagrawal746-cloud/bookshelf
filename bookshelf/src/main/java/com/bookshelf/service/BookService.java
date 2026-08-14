package com.bookshelf.service;

import com.bookshelf.dto.book.BookDTO;
import com.bookshelf.dto.book.BookMapper;
import com.bookshelf.dto.book.CreateBookRequest;
import com.bookshelf.dto.book.UpdateBookRequest;
import com.bookshelf.entity.Book;
import com.bookshelf.entity.Category;
import com.bookshelf.integration.GoogleBooksService;
import com.bookshelf.repository.BookRepository;
import com.bookshelf.repository.CategoryRepository;
import com.bookshelf.repository.ListingRepository;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final BookMapper bookMapper;
    private final CategoryRepository categoryRepository;
    private final GoogleBooksService googleBooksService;
    private final ListingRepository listingRepository;

    public BookService(
        BookRepository bookRepository,
        BookMapper bookMapper,
        CategoryRepository categoryRepository,
        GoogleBooksService googleBooksService,
        ListingRepository listingRepository
) {
    this.bookRepository = bookRepository;
    this.bookMapper = bookMapper;
    this.categoryRepository = categoryRepository;
    this.googleBooksService = googleBooksService;
    this.listingRepository = listingRepository;
}

    @Transactional(readOnly = true)
    public Page<BookDTO> getBooks(String title, String author, Long categoryId, Pageable pageable) {
        Page<Book> page;

        if (title != null && !title.isBlank()) {
            page = bookRepository.findByTitleContainingIgnoreCase(title, pageable);
        } else if (author != null && !author.isBlank()) {
            page = bookRepository.findByAuthorContainingIgnoreCase(author, pageable);
        } else if (categoryId != null) {
            page = bookRepository.findByCategoryId(categoryId, pageable);
        } else {
            page = bookRepository.findAll(pageable);
        }

        return page.map(bookMapper::toBookDTO);
    }

    @Transactional(readOnly = true)
    public BookDTO getBook(Long id) {
        return bookRepository.findById(id)
                .map(bookMapper::toBookDTO)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Book not found"));
    }

    @Transactional
    public BookDTO createBook(
            CreateBookRequest request
    ) {
    
        Category category =
                categoryRepository.findById(
                        request.getCategoryId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Category not found"
                        ));
        bookRepository.findByIsbn(request.getIsbn())
        .ifPresent(existingBook -> {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Book with this ISBN already exists."
            );
        });
        Book book = new Book();
    
        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn());
        book.setPublisher(request.getPublisher());
        book.setDescription(request.getDescription());
        book.setMsrp(request.getMsrp());
        book.setPublicationYear(
                request.getPublicationYear()
        );
        book.setLanguage(
                request.getLanguage()
        );
        book.setImageUrl(
        request.getImageUrl()
        );
        book.setPageCount(
                request.getPageCount()
        );
    
        book.setCategory(category);

        Book saved =
                bookRepository.save(book);
    
        return bookMapper.toBookDTO(saved);
    }

    @Transactional
public BookDTO importBookByIsbn(
        String isbn,
        Long categoryId
) {

    Category category =
            categoryRepository.findById(
                    categoryId
            )
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Category not found"
                    ));

    Map<String, Object> data =
            googleBooksService.fetchBook(
                    isbn
            );

    Book book = new Book();

    book.setTitle(
            (String) data.get("title")
    );

    book.setIsbn(isbn);

    Object publishDate =
            data.get("publish_date");

    if (publishDate != null) {

        try {

            String year =
                    publishDate
                            .toString()
                            .replaceAll(
                                    "[^0-9]",
                                    ""
                            );

            if (year.length() >= 4) {

                book.setPublicationYear(
                        Integer.parseInt(
                                year.substring(
                                        0,
                                        4
                                )
                        )
                );
            }

        } catch (Exception ignored) {
        }
    }

    book.setImageUrl(
            "https://covers.openlibrary.org/b/isbn/"
                    + isbn
                    + "-L.jpg"
    );

    book.setCategory(category);

    Book saved =
            bookRepository.save(book);

    return bookMapper.toBookDTO(
            saved
    );
}

@Transactional
public BookDTO updateBook(
        Long id,
        UpdateBookRequest request
) {

    Book book = bookRepository
            .findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Book not found"
                    ));

    Category category = categoryRepository
            .findById(
                    request.getCategoryId()
            )
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Category not found"
                    ));

    book.setTitle(
            request.getTitle()
    );

    book.setAuthor(
            request.getAuthor()
    );

    book.setIsbn(
            request.getIsbn()
    );

    book.setPublisher(
            request.getPublisher()
    );

    book.setDescription(
            request.getDescription()
    );

    book.setMsrp(
            request.getMsrp()
    );

    book.setPublicationYear(
            request.getPublicationYear()
    );

    book.setLanguage(
            request.getLanguage()
    );

    book.setImageUrl(
            request.getImageUrl()
    );

    book.setPageCount(
            request.getPageCount()
    );

    book.setCategory(
            category
    );

    return bookMapper.toBookDTO(
            bookRepository.save(book)
    );
}

@Transactional
public void deleteBook(Long id) {

    Book book = bookRepository
            .findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Book not found"
                    ));

    if (listingRepository.existsByBookId(id)) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Book is used in listings"
        );
    }

    bookRepository.delete(book);
}
}
