// config/socket.js - Socket.io configuration
const { Server } = require('socket.io');

let io;

// Map of userId -> socketId for tracking online users
const onlineUsers = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User comes online
    socket.on('join', ({ userId }) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      io.emit('user_online', { userId });
      console.log(`👤 User online: ${userId}`);
    });

    // Join a conversation room
    socket.on('join_conversation', ({ conversationId }) => {
      socket.join(conversationId);
      console.log(`💬 Socket ${socket.id} joined conversation: ${conversationId}`);
    });

    // Leave a conversation room
    socket.on('leave_conversation', ({ conversationId }) => {
      socket.leave(conversationId);
    });

    // Send message
    socket.on('send_message', (message) => {
      // Broadcast to everyone in the conversation room except sender
      socket.to(message.conversationId).emit('new_message', message);
    });

    // Typing indicators
    socket.on('typing', ({ conversationId, userId, userName }) => {
      socket.to(conversationId).emit('typing', { conversationId, userId, userName });
    });

    socket.on('stop_typing', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('stop_typing', { conversationId, userId });
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('user_offline', { userId: socket.userId });
        console.log(`👤 User offline: ${socket.userId}`);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

const getOnlineUsers = () => onlineUsers;

module.exports = { initSocket, getIO, getOnlineUsers };
