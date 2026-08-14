package com.bookshelf.controller;

import com.bookshelf.dto.auth.AuthRequest;
import com.bookshelf.dto.auth.AuthResponse;
import com.bookshelf.dto.auth.RegisterRequest;
import com.bookshelf.dto.user.UserDTO;
import com.bookshelf.security.CustomUserDetailsService;
import com.bookshelf.security.JwtService;
import com.bookshelf.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;
private final CustomUserDetailsService customUserDetailsService;

    public AuthController(
        UserService userService,
        JwtService jwtService,
        CustomUserDetailsService customUserDetailsService
) {
    this.userService = userService;
    this.jwtService = jwtService;
    this.customUserDetailsService = customUserDetailsService;
}

    @PostMapping("/register")
    public ResponseEntity<UserDTO> register(@Valid @RequestBody RegisterRequest request) {
        UserDTO saved = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/login")
public ResponseEntity<AuthResponse> login(
        @Valid @RequestBody AuthRequest request
) {

    userService.authenticate(request);

    UserDetails userDetails =
            customUserDetailsService
                    .loadUserByUsername(
                            request.getEmail()
                    );

    String token =
            jwtService.generateToken(
                    userDetails
            );

    return ResponseEntity.ok(
            new AuthResponse(
                    token,
                    null,
                    86400000
            )
    );
}
}
