package com.bookshelf.controller;

import com.bookshelf.dto.user.ChangeRoleRequest;
import com.bookshelf.dto.user.UserDTO;
import com.bookshelf.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PreAuthorize("@authorizationService.canAccessUser(#id, authentication)")
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUser(@PathVariable Long id) {
       return ResponseEntity.ok(userService.getUserById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin-test")
    public String adminTest() {
        return "Admin Access";
    }

    @PreAuthorize("hasRole('BUYER')")
    @GetMapping("/buyer-test")
    public String buyerTest() {
        return "Buyer Access";
    }

    @PreAuthorize("hasRole('SELLER')")
    @GetMapping("/seller-test")
    public String sellerTest() {
        return "Seller Access";
    }

    @GetMapping("/me")
public ResponseEntity<UserDTO> me(
        Authentication authentication
) {

    return ResponseEntity.ok(
            userService.getCurrentUser(
                    authentication.getName()
            )
    );
}

@PreAuthorize("hasRole('ADMIN')")
@PutMapping("/{id}/role")
public ResponseEntity<UserDTO> changeRole(
        @PathVariable Long id,
        @RequestBody ChangeRoleRequest request,
        Authentication authentication
) {

    return ResponseEntity.ok(
            userService.changeRole(
                    id,
                    request.getRole(),
                    authentication.getName()
            )
    );
}

@PutMapping("/{id}/disable")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Void> disableUser(
        @PathVariable Long id
) {

    userService.disableUser(id);

    return ResponseEntity.noContent()
            .build();
}

@PutMapping("/{id}/enable")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Void> enableUser(
        @PathVariable Long id
) {

    userService.enableUser(id);

    return ResponseEntity.noContent()
            .build();
}

@PreAuthorize("hasRole('ADMIN')")
@GetMapping
public ResponseEntity<Page<UserDTO>> getAllUsers(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
) {

    Pageable pageable = PageRequest.of(page, size);

    return ResponseEntity.ok(
            userService.getAllUsers(pageable)
    );

}
}
