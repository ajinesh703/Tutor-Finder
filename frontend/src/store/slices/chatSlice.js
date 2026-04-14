// store/slices/chatSlice.js - Chat state management
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';

export const fetchConversations = createAsyncThunk('chat/fetchConversations', async (_, thunkAPI) => {
  try {
    const response = await chatService.getConversations();
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const createConversation = createAsyncThunk('chat/createConversation', async (participantId, thunkAPI) => {
  try {
    const response = await chatService.createConversation(participantId);
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const fetchMessages = createAsyncThunk('chat/fetchMessages', async ({ conversationId, page }, thunkAPI) => {
  try {
    const response = await chatService.getMessages(conversationId, { page });
    return { conversationId, ...response.data };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const sendMessage = createAsyncThunk('chat/sendMessage', async (formData, thunkAPI) => {
  try {
    const response = await chatService.sendMessage(formData);
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    activeConversation: null,
    messages: [],
    isLoading: false,
    typingUsers: {},
    onlineUsers: [],
  },
  reducers: {
    setActiveConversation: (state, action) => {
      state.activeConversation = action.payload;
    },
    addMessage: (state, action) => {
      const msg = action.payload;
      // Avoid duplicates
      if (!state.messages.find(m => m._id === msg._id)) {
        state.messages.push(msg);
      }
      // Update conversation's last message
      const conv = state.conversations.find(c => c._id === msg.conversationId);
      if (conv) {
        conv.lastMessage = msg;
      }
    },
    setTyping: (state, action) => {
      const { conversationId, userId, userName } = action.payload;
      state.typingUsers[conversationId] = { userId, userName };
    },
    clearTyping: (state, action) => {
      const { conversationId } = action.payload;
      delete state.typingUsers[conversationId];
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addOnlineUser: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },
    removeOnlineUser: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(id => id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.conversations = action.payload;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        const exists = state.conversations.find(c => c._id === action.payload._id);
        if (!exists) {
          state.conversations.unshift(action.payload);
        }
        state.activeConversation = action.payload;
      })
      .addCase(fetchMessages.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages = action.payload.data;
      })
      .addCase(fetchMessages.rejected, (state) => { state.isLoading = false; })
      .addCase(sendMessage.fulfilled, (state, action) => {
        if (!state.messages.find(m => m._id === action.payload._id)) {
          state.messages.push(action.payload);
        }
      });
  },
});

export const {
  setActiveConversation,
  addMessage,
  setTyping,
  clearTyping,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
} = chatSlice.actions;
export default chatSlice.reducer;
