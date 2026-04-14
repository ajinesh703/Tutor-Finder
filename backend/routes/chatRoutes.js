// routes/chatRoutes.js - Chat routes
const express = require('express');
const router = express.Router();
const {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// All chat routes are protected
router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/messages/:conversationId', getMessages);
router.post('/messages', uploadSingle, sendMessage);

module.exports = router;
