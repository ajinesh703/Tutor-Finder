// pages/Chat.jsx - WhatsApp-style chat page
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import {
  fetchConversations,
  fetchMessages,
  sendMessage,
  setActiveConversation,
} from '../store/slices/chatSlice';
import useAuth from '../hooks/useAuth';
import useSocket from '../hooks/useSocket';
import Avatar from '../components/ui/Avatar';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatTime, timeAgo, getAvatarUrl, truncate } from '../utils/helpers';

const Chat = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useAuth();
  const { joinConversation, leaveConversation, emitTyping, emitStopTyping } = useSocket();
  const { conversations, activeConversation, messages, isLoading, typingUsers, onlineUsers } = useSelector((state) => state.chat);

  const [messageText, setMessageText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileList, setShowMobileList] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Load conversations
  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  // Auto-select conversation from navigation state
  useEffect(() => {
    if (location.state?.conversationId && conversations.length > 0) {
      const conv = conversations.find((c) => c._id === location.state.conversationId);
      if (conv) {
        selectConversation(conv);
      }
    }
  }, [location.state, conversations]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectConversation = (conv) => {
    // Leave previous conversation room
    if (activeConversation) {
      leaveConversation(activeConversation._id);
    }
    dispatch(setActiveConversation(conv));
    dispatch(fetchMessages({ conversationId: conv._id }));
    joinConversation(conv._id);
    setShowMobileList(false);
  };

  const getOtherParticipant = (conv) => {
    if (!conv?.participants) return null;
    return conv.participants.find((p) => p._id !== user?._id);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() && !selectedFile) return;
    if (!activeConversation) return;

    const formData = new FormData();
    formData.append('conversationId', activeConversation._id);
    formData.append('content', messageText);
    if (selectedFile) {
      formData.append('file', selectedFile);
      formData.append('fileType', selectedFile.type.startsWith('image/') ? 'image' : 'file');
    }

    dispatch(sendMessage(formData));
    setMessageText('');
    setSelectedFile(null);
    emitStopTyping(activeConversation._id);
  };

  const handleTyping = (e) => {
    setMessageText(e.target.value);
    if (activeConversation) {
      emitTyping(activeConversation._id);
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        emitStopTyping(activeConversation._id);
      }, 2000);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery) return true;
    const other = getOtherParticipant(conv);
    return other?.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isUserOnline = (userId) => onlineUsers.includes(userId);
  const currentTyping = activeConversation ? typingUsers[activeConversation._id] : null;

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="glass-card overflow-hidden chat-container flex">
          {/* Conversation List */}
          <div className={`w-full md:w-96 border-r border-dark-700/50 flex flex-col ${
            !showMobileList && activeConversation ? 'hidden md:flex' : 'flex'
          }`}>
            {/* List Header */}
            <div className="p-4 border-b border-dark-800">
              <h2 className="text-xl font-bold text-white mb-3">💬 Chats</h2>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="input-field text-sm !py-2.5"
              />
            </div>

            {/* Conversations */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-dark-400 text-sm">
                  <p className="text-3xl mb-2">💬</p>
                  <p>No conversations yet</p>
                  <p className="text-xs mt-1">Start chatting by visiting a tutor's profile</p>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const other = getOtherParticipant(conv);
                  if (!other) return null;
                  const isActive = activeConversation?._id === conv._id;

                  return (
                    <div
                      key={conv._id}
                      onClick={() => selectConversation(conv)}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all border-b border-dark-800/30 ${
                        isActive
                          ? 'bg-primary-500/10 border-l-2 border-l-primary-500'
                          : 'hover:bg-dark-800/30'
                      }`}
                    >
                      <Avatar
                        src={other.avatar}
                        name={other.name}
                        size="md"
                        isOnline={isUserOnline(other._id)}
                        showStatus
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className={`text-sm font-semibold truncate ${isActive ? 'text-primary-400' : 'text-white'}`}>
                            {other.name}
                          </h3>
                          {conv.lastMessage && (
                            <span className="text-xs text-dark-500">
                              {formatTime(conv.lastMessage.createdAt || conv.updatedAt)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-dark-400 truncate mt-0.5">
                          {conv.lastMessage
                            ? truncate(conv.lastMessage.content || '📎 File', 40)
                            : 'Start a conversation'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className={`flex-1 flex flex-col ${
            showMobileList && !activeConversation ? 'hidden md:flex' : 'flex'
          }`}>
            {!activeConversation ? (
              <div className="flex-1 flex items-center justify-center text-center text-dark-400">
                <div>
                  <p className="text-5xl mb-4">💬</p>
                  <p className="text-lg font-semibold text-white mb-1">Select a conversation</p>
                  <p className="text-sm">Choose a chat from the list to start messaging</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-dark-800 bg-dark-900/50">
                  <button
                    onClick={() => {
                      setShowMobileList(true);
                      dispatch(setActiveConversation(null));
                    }}
                    className="md:hidden p-1 text-dark-400 hover:text-white"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>

                  {(() => {
                    const other = getOtherParticipant(activeConversation);
                    if (!other) return null;
                    return (
                      <>
                        <Avatar src={other.avatar} name={other.name} size="sm" isOnline={isUserOnline(other._id)} showStatus />
                        <div>
                          <h3 className="text-sm font-semibold text-white">{other.name}</h3>
                          <p className="text-xs text-dark-400">
                            {currentTyping ? (
                              <span className="text-primary-400 animate-pulse-soft">typing...</span>
                            ) : isUserOnline(other._id) ? (
                              <span className="text-emerald-400">Online</span>
                            ) : 'Offline'}
                          </p>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {isLoading ? (
                    <div className="flex justify-center py-8">
                      <LoadingSpinner text="Loading messages..." />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-12 text-dark-400 text-sm">
                      <p className="text-3xl mb-2">👋</p>
                      <p>Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                      return (
                        <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                            isMine
                              ? 'bg-primary-600 text-white rounded-br-md'
                              : 'bg-dark-800 text-dark-100 rounded-bl-md'
                          }`}>
                            {!isMine && msg.sender?.name && (
                              <p className="text-xs font-semibold text-primary-400 mb-1">{msg.sender.name}</p>
                            )}
                            {msg.fileUrl && msg.fileType === 'image' && (
                              <img src={msg.fileUrl} alt="" className="max-w-full rounded-lg mb-2 max-h-64 object-cover" />
                            )}
                            {msg.fileUrl && msg.fileType === 'file' && (
                              <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-2 bg-dark-700/50 rounded-lg mb-2 text-sm hover:bg-dark-700 transition-colors">
                                <span>📎</span>
                                <span className="truncate">{msg.fileName || 'File'}</span>
                              </a>
                            )}
                            {msg.content && <p className="text-sm leading-relaxed">{msg.content}</p>}
                            <p className={`text-[10px] mt-1 text-right ${isMine ? 'text-primary-200' : 'text-dark-500'}`}>
                              {formatTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Typing indicator */}
                {currentTyping && (
                  <div className="px-4 pb-1">
                    <p className="text-xs text-primary-400 animate-pulse-soft">
                      {currentTyping.userName} is typing...
                    </p>
                  </div>
                )}

                {/* File preview */}
                {selectedFile && (
                  <div className="px-4 py-2 bg-dark-800/50 border-t border-dark-700 flex items-center gap-3">
                    <span className="text-sm text-dark-300 truncate flex-1">
                      📎 {selectedFile.name}
                    </span>
                    <button onClick={() => setSelectedFile(null)} className="text-dark-400 hover:text-red-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}

                {/* Input */}
                <form onSubmit={handleSendMessage} className="px-4 py-3 border-t border-dark-800 flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-xl transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                  </button>

                  <input
                    type="text"
                    value={messageText}
                    onChange={handleTyping}
                    placeholder="Type a message..."
                    className="input-field flex-1 !py-2.5 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={!messageText.trim() && !selectedFile}
                    className="p-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
