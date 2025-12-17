package com.chatapp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Controller
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {
    
    @Autowired
    private MessageRepository messageRepository;
    
    @Autowired
    private UserRepository userRepository;

    @MessageMapping("/private-chat")
    public void sendPrivateMessage(Message message) {
        Message savedMessage = messageRepository.save(message);
        // Send to both sender and receiver
        messagingTemplate.convertAndSend("/topic/private/" + message.getReceiver(), savedMessage);
        messagingTemplate.convertAndSend("/topic/private/" + message.getSender(), savedMessage);
    }
    
    @Autowired
    private org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;
    
    @GetMapping("/api/messages/{otherUser}")
    @ResponseBody
    public List<Message> getMessages(@PathVariable String otherUser, @RequestParam String currentUser) {
        return messageRepository.findBySenderAndReceiverOrReceiverAndSenderOrderByTimestampAsc(
            currentUser, otherUser, otherUser, currentUser);
    }
    
    @GetMapping("/api/users")
    @ResponseBody
    public List<User> getUsers(@RequestParam String currentUser) {
        return userRepository.findByUsernameNot(currentUser);
    }
}