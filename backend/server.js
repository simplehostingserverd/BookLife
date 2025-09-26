import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import roomRoutes from './routes/rooms.js';
import bookRoutes from './routes/books.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/books', bookRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Book Social Platform API is running',
    timestamp: new Date().toISOString()
  });
});

const activeUsers = new Map();
const roomUsers = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('user:join', (userData) => {
    activeUsers.set(socket.id, userData);
    console.log(`User ${userData.username} joined`);
  });

  socket.on('room:join', (roomData) => {
    const { roomId, userId, username } = roomData;

    socket.join(roomId);

    if (!roomUsers.has(roomId)) {
      roomUsers.set(roomId, new Set());
    }
    roomUsers.get(roomId).add({ userId, username, socketId: socket.id });

    socket.to(roomId).emit('user:joined', {
      userId,
      username,
      message: `${username} joined the room`
    });

    socket.emit('room:joined', { roomId });
  });

  socket.on('room:leave', (roomData) => {
    const { roomId, userId, username } = roomData;

    socket.leave(roomId);

    if (roomUsers.has(roomId)) {
      const users = roomUsers.get(roomId);
      users.forEach(user => {
        if (user.socketId === socket.id) {
          users.delete(user);
        }
      });
    }

    socket.to(roomId).emit('user:left', {
      userId,
      username,
      message: `${username} left the room`
    });
  });

  socket.on('message:send', (messageData) => {
    const { roomId, message, userId, username } = messageData;

    const messageObj = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content: message,
      userId,
      username,
      roomId,
      timestamp: new Date(),
      type: 'text'
    };

    io.to(roomId).emit('message:receive', messageObj);
  });

  socket.on('typing:start', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user:typing', { username, isTyping: true });
  });

  socket.on('typing:stop', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user:typing', { username, isTyping: false });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);

    const userData = activeUsers.get(socket.id);
    if (userData) {
      activeUsers.delete(socket.id);

      roomUsers.forEach((users, roomId) => {
        users.forEach(user => {
          if (user.socketId === socket.id) {
            users.delete(user);
            socket.to(roomId).emit('user:left', {
              userId: user.userId,
              username: user.username,
              message: `${user.username} disconnected`
            });
          }
        });
      });
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 API available at http://localhost:${PORT}/api`);
  console.log(`📚 Book Social Platform Backend`);
});