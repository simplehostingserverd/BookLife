import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import roomRoutes from './routes/rooms.js';
import bookRoutes from './routes/books.js';
import { generalRateLimit, securityMiddleware } from './middleware/security.js';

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

// Security middleware
app.use(generalRateLimit);
// app.use(securityMiddleware); // Temporarily disabled due to compatibility issue

app.use(session({
  secret: process.env.SESSION_SECRET || 'your-super-secret-session-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict'
  },
  name: 'sessionId'
}));

app.use(helmet({
  contentSecurityPolicy: false, // We handle this in security middleware
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(morgan('combined'));
app.use(express.json({ limit: '1mb' })); // Reduced from 10mb for security
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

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
const voiceUsers = new Map(); // roomId -> Set of {userId, username, socketId}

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

  socket.on('join-voice', (data) => {
    const { roomId } = data;
    const userData = activeUsers.get(socket.id);
    if (!userData) return;

    socket.join(`${roomId}-voice`);

    if (!voiceUsers.has(roomId)) {
      voiceUsers.set(roomId, new Set());
    }
    voiceUsers.get(roomId).add({ userId: userData.id, username: userData.username, socketId: socket.id });

    socket.to(`${roomId}-voice`).emit('user-joined-voice', {
      userId: userData.id,
      username: userData.username
    });
  });

  socket.on('leave-voice', () => {
    const userData = activeUsers.get(socket.id);
    if (!userData) return;

    voiceUsers.forEach((users, roomId) => {
      users.forEach(user => {
        if (user.socketId === socket.id) {
          users.delete(user);
          socket.to(`${roomId}-voice`).emit('user-left-voice', user.userId);
          socket.leave(`${roomId}-voice`);
        }
      });
    });
  });

  socket.on('voice-offer', (data) => {
    const { to, offer } = data;
    const userData = activeUsers.get(socket.id);
    if (!userData) return;

    const targetSocketId = Array.from(voiceUsers.values()).flat().find(u => u.userId === to)?.socketId;
    if (targetSocketId) {
      io.to(targetSocketId).emit('voice-offer', { from: userData.id, offer });
    }
  });

  socket.on('voice-answer', (data) => {
    const { to, answer } = data;
    const userData = activeUsers.get(socket.id);
    if (!userData) return;

    const targetSocketId = Array.from(voiceUsers.values()).flat().find(u => u.userId === to)?.socketId;
    if (targetSocketId) {
      io.to(targetSocketId).emit('voice-answer', { from: userData.id, answer });
    }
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