package com.bookshelf.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<?> handleResponseStatus(
            ResponseStatusException ex
    ) {

        return ResponseEntity
                .status(ex.getStatusCode())
                .body(
                        Map.of(
                                "timestamp", Instant.now(),
                                "status",
                                ex.getStatusCode().value(),
                                "message",
                                ex.getReason()
                        )
                );
    }

//     @ExceptionHandler(Exception.class)
//     public ResponseEntity<?> handleGeneric(
//             Exception ex
//     ) {

//         return ResponseEntity
//                 .status(HttpStatus.INTERNAL_SERVER_ERROR)
//                 .body(
//                         Map.of(
//                                 "timestamp", Instant.now(),
//                                 "status", 500,
//                                 "message",
//                                 ex.getMessage()
//                         )
//                 );
//     }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<?> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex
    ) {
    
        return ResponseEntity.status(405).body(
                Map.of(
                        "timestamp", Instant.now(),
                        "status", 405,
                        "message", ex.getMessage()
                )
        );
    }
    @ExceptionHandler(Exception.class)
public ResponseEntity<?> handleGeneric(Exception ex) {

    ex.printStackTrace();

    Throwable root = ex;

    while (root.getCause() != null) {
        root = root.getCause();
    }

    System.out.println("=================================");
    System.out.println("ROOT CAUSE = " + root);
    System.out.println("=================================");

    return ResponseEntity.status(500)
            .body(Map.of(
                    "status",500,
                    "message", root.toString()
            ));
}
}