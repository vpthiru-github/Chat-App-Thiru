import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axios from 'axios';

interface Message {
  id: string;
  sender: string;
  receiver: string;
  content: string;
  fileUrl?: string;
  fileName?: string;
  messageType: string;
  timestamp: string;
}

interface User {
  id: string;
  username: string;
}

interface PrivateChatProps {
  user: string;
  onLogout: () => void;
}

const PrivateChat: React.FC<PrivateChatProps> = ({ user, onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [stompClient, setStompClient] = useState<Client | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadUsers();
    setupWebSocket();
    return () => {
      if (stompClient) {
        stompClient.deactivate();
      }
    };
  }, [selectedUser]);

  useEffect(() => {
    if (selectedUser) {
      loadMessages(selectedUser);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (selectedUser && stompClient) {
      // Reload messages when user changes to get latest
      loadMessages(selectedUser);
    }
  }, [selectedUser, stompClient]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadUsers = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/users?currentUser=${user}`);
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadMessages = async (otherUser: string) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/messages/${otherUser}?currentUser=${user}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const setupWebSocket = () => {
    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        client.subscribe(`/topic/private/${user}`, (message) => {
          const receivedMessage = JSON.parse(message.body);
          // Only show message if it's part of current conversation
          if (selectedUser && (receivedMessage.sender === selectedUser || receivedMessage.receiver === selectedUser)) {
            setMessages(prev => {
              // Avoid duplicates
              if (prev.find(m => m.id === receivedMessage.id)) {
                return prev;
              }
              return [...prev, receivedMessage];
            });
          }
        });
      }
    });

    client.activate();
    setStompClient(client);
  };

  const sendMessage = async () => {
    if (!selectedUser) return;

    if (selectedFile) {
      await sendFile();
    } else if (newMessage.trim() && stompClient) {
      const message = {
        sender: user,
        receiver: selectedUser,
        content: newMessage.trim(),
        messageType: 'text'
      };

      stompClient.publish({
        destination: '/app/private-chat',
        body: JSON.stringify(message)
      });

      setNewMessage('');
    }
  };

  const sendFile = async () => {
    if (!selectedFile || !selectedUser) return;

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const uploadResponse = await axios.post('http://localhost:8080/api/files/upload', formData);
      
      const message = {
        sender: user,
        receiver: selectedUser,
        content: `File: ${uploadResponse.data.fileName}`,
        fileUrl: uploadResponse.data.fileUrl,
        fileName: uploadResponse.data.fileName,
        messageType: 'file'
      };

      if (stompClient) {
        stompClient.publish({
          destination: '/app/private-chat',
          body: JSON.stringify(message)
        });
      }

      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const downloadFile = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = `http://localhost:8080${fileUrl}`;
    link.download = fileName;
    link.click();
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="private-chat-container">
      <div className="chat-header">
        <h2>Private Chat</h2>
        <div>
          <span>Welcome, {user}!</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div className="chat-body">
        <div className="users-sidebar">
          <h3>Users</h3>
          {users.map((u) => (
            <div
              key={u.id}
              className={`user-item ${selectedUser === u.username ? 'selected' : ''}`}
              onClick={() => setSelectedUser(u.username)}
            >
              {u.username}
            </div>
          ))}
        </div>

        <div className="chat-area">
          {selectedUser ? (
            <>
              <div className="chat-with">Chat with {selectedUser}</div>
              <div className="messages-container">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.sender === user ? 'own-message' : ''}`}
                  >
                    <strong>{message.sender}: </strong>
                    {message.messageType === 'file' ? (
                      <span
                        className="file-message"
                        onClick={() => downloadFile(message.fileUrl!, message.fileName!)}
                      >
                        📎 {message.fileName}
                      </span>
                    ) : (
                      message.content
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="message-input">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                <button onClick={() => fileInputRef.current?.click()}>📎</button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={selectedFile ? `File: ${selectedFile.name}` : "Type a message..."}
                  disabled={!!selectedFile}
                />
                <button onClick={sendMessage}>Send</button>
              </div>
            </>
          ) : (
            <div className="no-chat">Select a user to start chatting</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrivateChat;