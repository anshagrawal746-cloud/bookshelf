package com.bookshelf.security;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service("authorizationService")
public class AuthorizationService {

    public boolean canAccessUser(
            Long requestedUserId,
            Authentication authentication
    ) {

        SecurityUser securityUser =
                (SecurityUser)
                        authentication.getPrincipal();

        Long currentUserId =
                securityUser
                        .getUser()
                        .getId();

        boolean isAdmin =
                securityUser
                        .getUser()
                        .getRole()
                        .name()
                        .equals("ADMIN");

        return isAdmin ||
                currentUserId.equals(
                        requestedUserId
                );
    }
}