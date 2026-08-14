package com.bookshelf.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
public class GoogleBooksService {

    private final RestTemplate restTemplate;

    @Value("${openlibrary.api.url}")
    private String apiUrl;

    public GoogleBooksService(
            RestTemplate restTemplate
    ) {
        this.restTemplate = restTemplate;
    }

    public Map<String, Object> fetchBook(
            String isbn
    ) {

        String url =
                apiUrl +
                isbn +
                ".json";

        return restTemplate.getForObject(
                url,
                Map.class
        );
    }
}