package com.bookshelf.controller;

import com.bookshelf.dto.message.CreateMessageRequest;
import com.bookshelf.dto.message.MessageDTO;
import com.bookshelf.security.SecurityUser;
import com.bookshelf.service.MessageService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(
            MessageService messageService
    ) {
        this.messageService = messageService;
    }

    @PostMapping
    @PreAuthorize(
            "hasAnyRole('BUYER','SELLER','ADMIN')"
    )
    public MessageDTO sendMessage(
            @AuthenticationPrincipal
            SecurityUser user,

            @Valid
            @RequestBody
            CreateMessageRequest request
    ) {

        return messageService.sendMessage(
                user.getUser().getId(),
                request
        );
    }

    @GetMapping("/inbox")
    public Page<MessageDTO> inbox(
            @AuthenticationPrincipal
            SecurityUser user,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "20")
            int size
    ) {

        return messageService.getInbox(
                user.getUser().getId(),
                PageRequest.of(page, size)
        );
    }

    @GetMapping("/sent")
    public Page<MessageDTO> sent(
            @AuthenticationPrincipal
            SecurityUser user,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "20")
            int size
    ) {

        return messageService.getSentMessages(
                user.getUser().getId(),
                PageRequest.of(page, size)
        );
    }

    @GetMapping("/conversation/{userId}")
    public Page<MessageDTO> conversation(
            @AuthenticationPrincipal
            SecurityUser user,

            @PathVariable
            Long userId,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "20")
            int size
    ) {

        return messageService.getConversation(
                user.getUser().getId(),
                userId,
                PageRequest.of(page, size)
        );
    }
}