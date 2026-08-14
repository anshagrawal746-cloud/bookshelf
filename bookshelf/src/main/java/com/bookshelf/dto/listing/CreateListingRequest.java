package com.bookshelf.dto.listing;

import java.math.BigDecimal;

import com.bookshelf.entity.ListingCondition;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

public class CreateListingRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String description;

    

@NotNull
@DecimalMin(value = "0.01")
private BigDecimal price;

    @NotNull
    @Min(0)
    private Integer quantity;

    @NotNull
    private ListingCondition condition;

    @NotNull
    private Long bookId;

    public CreateListingRequest() {
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public ListingCondition getCondition() {
        return condition;
    }

    public void setCondition(ListingCondition condition) {
        this.condition = condition;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }
}
