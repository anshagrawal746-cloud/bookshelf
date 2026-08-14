package com.bookshelf.service;

import com.bookshelf.dto.auth.AuthRequest;
import com.bookshelf.dto.auth.RegisterRequest;
import com.bookshelf.dto.user.UserDTO;
import com.bookshelf.dto.user.UserMapper;
import com.bookshelf.entity.Role;
import com.bookshelf.entity.User;
import com.bookshelf.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       UserMapper userMapper,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return userMapper.toUserDTO(user);
    }

    @Transactional
    public UserDTO createUser(RegisterRequest request) {
        userRepository.findByEmail(request.getEmail()).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        });

        User user = userMapper.registerRequestToUser(request);
        user.setRole(Role.BUYER);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        User saved = userRepository.save(user);
        return userMapper.toUserDTO(saved);
    }

@Transactional(readOnly = true)
public UserDTO getCurrentUser(String email) {

    User user = userRepository
            .findByEmail(email)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "User not found"
                    ));

    return userMapper.toUserDTO(user);
}

    @Transactional(readOnly = true)
    public UserDTO authenticate(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return userMapper.toUserDTO(user);
    }

    @Transactional
   public UserDTO changeRole(
        Long userId,
        Role role,
        String adminEmail
) {

    User admin = userRepository.findByEmail(adminEmail)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Admin not found"
                    ));

    if (admin.getId().equals(userId)) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot change your own role."
        );
    }

    User user = userRepository.findById(userId)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "User not found"
                    ));

    user.setRole(role);

    return userMapper.toUserDTO(
            userRepository.save(user)
    );
}

    @Transactional
public void disableUser(Long id) {

    User user = userRepository
            .findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "User not found"
                    ));

    user.setEnabled(false);

    userRepository.save(user);
}

@Transactional
public void enableUser(Long id) {

    User user = userRepository
            .findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "User not found"
                    ));

    user.setEnabled(true);

    userRepository.save(user);
}

@Transactional(readOnly = true)
public Page<UserDTO> getAllUsers(Pageable pageable) {

    return userRepository
            .findAll(pageable)
            .map(userMapper::toUserDTO);

} 
}
