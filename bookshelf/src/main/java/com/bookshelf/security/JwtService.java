package com.bookshelf.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(UserDetails userDetails) {

    SecurityUser securityUser =
            (SecurityUser) userDetails;

    Date now = new Date();

    Date expiryDate = new Date(
            now.getTime() + jwtExpiration
    );

    return Jwts.builder()

            .subject(userDetails.getUsername())

            .claim(
                    "role",
                    securityUser
                            .getUser()
                            .getRole()
                            .name()
            )

            .claim(
                    "userId",
                    securityUser
                            .getUser()
                            .getId()
            )

            .issuedAt(now)

            .expiration(expiryDate)

            .signWith(
                    getSigningKey(),
                    Jwts.SIG.HS256
            )

            .compact();
    }

    public String extractUsername(String token) {
        return extractClaim(
                token,
                Claims::getSubject
        );
    }

    public String extractRole(String token) {
        return extractClaim(token,claims -> claims.get(
        "role", String.class));
    }

    public Long extractUserId(String token) {
        return extractClaim(token,claims -> claims.get("userId",
        Long.class));
    }

    public Date extractExpiration(String token) {
        return extractClaim(
                token,
                Claims::getExpiration
        );
    }

    public <T> T extractClaim(
            String token,
            Function<Claims, T> resolver
    ) {

        Claims claims = extractAllClaims(token);

        return resolver.apply(claims);
    }

    public Claims extractAllClaimsPublic(String token) {
        return extractAllClaims(token);
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private boolean isTokenExpired(
            String token
    ) {

        return extractExpiration(token)
                .before(new Date());
    }

    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {

        String username =
                extractUsername(token);

        return username.equals(
                userDetails.getUsername()
        ) && !isTokenExpired(token);
    }
}