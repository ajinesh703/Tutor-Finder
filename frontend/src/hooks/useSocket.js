// hooks/useSocket.js - Socket.io connection hook
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import useAuth from './useAuth';
import { addMessage, setTyping, clearTyping, addOnlineUser, removeOnlineUser } from '../store/slices/chatSlice';
import { addNotification } from '../store/slices/notificationSlice';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const useSocket = () => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    // Connect to socket server
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('🔌 Socket connected');
      // Announce user is online
      socket.emit('join', { userId: user._id });
    });

    // Listen for new messages
    socket.on('new_message', (message) => {
      dispatch(addMessage(message));
    });

    // Listen for typing indicators
    socket.on('typing', (data) => {
      dispatch(setTyping(data));
    });

    socket.on('stop_typing', (data) => {
      dispatch(clearTyping(data));
    });

    // Online/offline status
    socket.on('user_online', ({ userId }) => {
      dispatch(addOnlineUser(userId));
    });

    socket.on('user_offline', ({ userId }) => {
      dispatch(removeOnlineUser(userId));
    });

    // Notifications
    socket.on('notification', (notification) => {
      dispatch(addNotification(notification));
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user?._id]);

  // Helper functions
  const joinConversation = (conversationId) => {
    socketRef.current?.emit('join_conversation', { conversationId });
  };

  const leaveConversation = (conversationId) => {
    socketRef.current?.emit('leave_conversation', { conversationId });
  };

  const emitTyping = (conversationId) => {
    socketRef.current?.emit('typing', {
      conversationId,
      userId: user?._id,
      userName: user?.name,
    });
  };

  const emitStopTyping = (conversationId) => {
    socketRef.current?.emit('stop_typing', {
      conversationId,
      userId: user?._id,
    });
  };

  return {
    socket: socketRef.current,
    joinConversation,
    leaveConversation,
    emitTyping,
    emitStopTyping,
  };
};

export default useSocket;
