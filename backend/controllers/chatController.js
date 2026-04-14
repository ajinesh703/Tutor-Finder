// controllers/chatController.js - Chat controller
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { getFileUrl } = require('../utils/helpers');
const { getIO, getOnlineUsers } = require('../config/socket');

/**
 * @desc    Get all conversations for current user
 * @route   GET /api/chat/conversations
 * @access  Private
 */
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'name avatar isOnline lastSeen role')
      .populate('lastMessage')
      .populate('groupId', 'name avatar')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    console.error('GetConversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Create or get existing conversation
 * @route   POST /api/chat/conversations
 * @access  Private
 */
const createConversation = async (req, res) => {
  try {
    const { participantId } = req.body;

    if (!participantId) {
      return res.status(400).json({
        success: false,
        message: 'Participant ID is required',
      });
    }

    // Check if user exists
    const participant = await User.findById(participantId);
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check for existing conversation between these two users
    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: {
        $all: [req.user._id, participantId],
        $size: 2,
      },
    })
      .populate('participants', 'name avatar isOnline lastSeen role')
      .populate('lastMessage');

    if (conversation) {
      return res.json({
        success: true,
        data: conversation,
        existing: true,
      });
    }

    // Create new conversation
    conversation = await Conversation.create({
      participants: [req.user._id, participantId],
      isGroup: false,
    });

    conversation = await conversation.populate(
      'participants',
      'name avatar isOnline lastSeen role'
    );

    res.status(201).json({
      success: true,
      data: conversation,
      existing: false,
    });
  } catch (error) {
    console.error('CreateConversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get messages for a conversation (paginated)
 * @route   GET /api/chat/messages/:conversationId
 * @access  Private
 */
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is part of conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this conversation',
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const messages = await Message.find({ conversationId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Message.countDocuments({ conversationId });

    res.json({
      success: true,
      count: messages.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data: messages.reverse(), // Return in chronological order
    });
  } catch (error) {
    console.error('GetMessages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Send a message
 * @route   POST /api/chat/messages
 * @access  Private
 */
const sendMessage = async (req, res) => {
  try {
    const { conversationId, content, fileType } = req.body;

    // Verify conversation exists and user is participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send messages in this conversation',
      });
    }

    // Build message data
    const messageData = {
      conversationId,
      sender: req.user._id,
      content: content || '',
      fileType: fileType || 'text',
      readBy: [req.user._id],
    };

    // Handle file upload
    if (req.file) {
      messageData.fileUrl = getFileUrl(req.file, req);
      messageData.fileName = req.file.originalname || req.file.filename;
      if (!fileType) {
        messageData.fileType = req.file.mimetype.startsWith('image/') ? 'image' : 'file';
      }
    }

    let message = await Message.create(messageData);
    message = await message.populate('sender', 'name avatar');

    // Update conversation's last message
    conversation.lastMessage = message._id;
    conversation.updatedAt = new Date();
    await conversation.save();

    // Emit message via Socket.io
    try {
      const io = getIO();
      const onlineUsers = getOnlineUsers();

      // Emit to conversation room
      io.to(conversationId).emit('new_message', message);

      // Send notification to offline participants
      conversation.participants.forEach((participantId) => {
        if (participantId.toString() !== req.user._id.toString()) {
          const socketId = onlineUsers.get(participantId.toString());
          if (socketId) {
            io.to(socketId).emit('notification', {
              type: 'message',
              title: 'New Message',
              content: `${req.user.name}: ${content || 'Sent a file'}`,
              relatedId: conversationId,
            });
          }
        }
      });
    } catch (socketError) {
      // Socket not initialized - messages still saved to DB
      console.log('Socket not available, message saved to DB only');
    }

    res.status(201).json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error('SendMessage error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { getConversations, createConversation, getMessages, sendMessage };
