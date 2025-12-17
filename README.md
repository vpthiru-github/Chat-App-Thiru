# Simple Chat Application

A minimal chat application with React frontend, Java Spring Boot backend, and MongoDB storage.

## Prerequisites

- Java 17+
- Node.js 16+
- MongoDB running on localhost:27017
- Maven

## Setup Instructions

### 1. Start MongoDB
Make sure MongoDB is running on `mongodb://localhost:27017/`

### 2. Backend Setup
```bash
cd backend
mvn spring-boot:run
```
Backend will run on http://localhost:8080

### 3. Frontend Setup
```bash
cd frontend
npm start
```
Frontend will run on http://localhost:3000

## Features

- User registration and login
- Real-time messaging using WebSocket
- Message persistence in MongoDB
- Simple and clean UI

## Usage

1. Open http://localhost:3000
2. Sign up with a username and password
3. Login and start chatting
4. Open multiple browser tabs to test real-time messaging

## API Endpoints

- POST `/api/auth/signup` - User registration
- POST `/api/auth/login` - User login
- GET `/api/messages` - Get all messages
- WebSocket `/ws` - Real-time messaging