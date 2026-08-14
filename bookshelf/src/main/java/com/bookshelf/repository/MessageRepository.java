package com.bookshelf.repository;
import com.bookshelf.entity.Message;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.repository.query.Param;

public interface MessageRepository extends JpaRepository<Message, Long> {

    Page<Message> findByReceiverId(Long receiverId, Pageable pageable);

    Page<Message> findBySenderId(Long senderId, Pageable pageable);

    Page<Message> findBySenderIdAndReceiverId(Long senderId, Long receiverId, Pageable pageable);

    Page<Message> findByReceiverIdAndSenderId(Long receiverId, Long senderId, Pageable pageable);
    @Query("""
    select m
    from Message m
    where
    (
        m.sender.id = :user1
        and
        m.receiver.id = :user2
    )
    or
    (
        m.sender.id = :user2
        and
        m.receiver.id = :user1
    )
    order by m.createdAt asc
    """)
    Page<Message> getConversation(
            @Param("user1") Long user1,
            @Param("user2") Long user2,
            Pageable pageable
    );
}
