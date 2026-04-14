// services/chatService.js - Chat API calls
import api from './api';

const chatService = {
  getConversations: () => api.get('/chat/conversations'),
  createConversation: (participantId) =>
    api.post('/chat/conversations', { participantId }),
  getMessages: (conversationId, params) =>
    api.get(`/chat/messages/${conversationId}`, { params }),
  sendMessage: (formData) =>
    api.post('/chat/messages', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default chatService;
