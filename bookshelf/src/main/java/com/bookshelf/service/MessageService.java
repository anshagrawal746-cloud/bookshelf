package com.bookshelf.service;

import com.bookshelf.dto.message.CreateMessageRequest;
import com.bookshelf.dto.message.MessageDTO;
import com.bookshelf.dto.message.MessageMapper;
import com.bookshelf.entity.Message;
import com.bookshelf.entity.User;
import com.bookshelf.repository.MessageRepository;
import com.bookshelf.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.http.HttpStatus;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import org.springframework.web.server.ResponseStatusException;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final MessageMapper messageMapper;

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository,
            MessageMapper messageMapper
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.messageMapper = messageMapper;
    }

    @Transactional
    public MessageDTO sendMessage(
            Long senderId,
            CreateMessageRequest request
    ) {

        User sender =
                userRepository.findById(senderId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Sender not found"
                                ));

        User receiver =
                userRepository.findById(
                        request.getReceiverId()
                )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Receiver not found"
                                ));

        if (sender.getId().equals(receiver.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot send message to yourself"
            );
        }

        Message message = new Message();

        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(
                request.getContent()
        );

        return messageMapper.toMessageDTO(
                messageRepository.save(message)
        );
    }

    public Page<MessageDTO> getInbox(
            Long userId,
            Pageable pageable
    ) {

        return messageRepository
                .findByReceiverId(
                        userId,
                        pageable
                )
                .map(messageMapper::toMessageDTO);
    }

    public Page<MessageDTO> getSentMessages(
            Long userId,
            Pageable pageable
    ) {

        return messageRepository
                .findBySenderId(
                        userId,
                        pageable
                )
                .map(messageMapper::toMessageDTO);
    }

    public Page<MessageDTO> getConversation(
            Long currentUserId,
            Long otherUserId,
            Pageable pageable
    ) {

        return messageRepository
                .getConversation(
                        currentUserId,
                        otherUserId,
                        pageable
                )
                .map(messageMapper::toMessageDTO);
    }
}