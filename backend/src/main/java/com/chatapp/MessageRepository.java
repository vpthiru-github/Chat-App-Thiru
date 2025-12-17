package com.chatapp;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface MessageRepository extends MongoRepository<Message, String> {
    List<Message> findBySenderAndReceiverOrReceiverAndSenderOrderByTimestampAsc(String sender1, String receiver1, String sender2, String receiver2);
}