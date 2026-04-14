// pages/GroupDetail.jsx - Group detail page with chat
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import groupService from '../services/groupService';
import { fetchMessages, sendMessage } from '../store/slices/chatSlice';
import useAuth from '../hooks/useAuth';
import useSocket from '../hooks/useSocket';
import Avatar from '../components/ui/Avatar';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatTime } from '../utils/helpers';

const GroupDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { joinConversation } = useSocket();
  const { messages, isLoading } = useSelector((state) => state.chat);

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageText, setMessageText] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const response = await groupService.getById(id);
        setGroup(response.data.data);
        if (response.data.data.conversationId) {
          dispatch(fetchMessages({ conversationId: response.data.data.conversationId }));
          joinConversation(response.data.data.conversationId);
        }
      } catch (err) {
        console.error('Failed to fetch group:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroup();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !group?.conversationId) return;
    const formData = new FormData();
    formData.append('conversationId', group.conversationId);
    formData.append('content', messageText);
    dispatch(sendMessage(formData));
    setMessageText('');
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" text="Loading group..." />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <p className="text-dark-400">Group not found</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="glass-card overflow-hidden" style={{ height: 'calc(100vh - 120px)' }}>
          <div className="flex h-full">
            {/* Chat area */}
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-dark-800">
                <div className="flex items-center gap-3">
                  <button onClick={() => navigate('/groups')} className="p-1 text-dark-400 hover:text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500/30 to-accent-500/30 rounded-xl flex items-center justify-center">
                    👥
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{group.name}</h3>
                    <p className="text-xs text-dark-400">{group.members?.length || 0} members</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMembers(!showMembers)}
                  className="btn-ghost text-sm"
                >
                  Members
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <LoadingSpinner text="Loading messages..." />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-dark-400">
                    <p className="text-3xl mb-2">💬</p>
                    <p className="text-sm">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                    return (
                      <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                          isMine ? 'bg-primary-600 text-white rounded-br-md' : 'bg-dark-800 text-dark-100 rounded-bl-md'
                        }`}>
                          {!isMine && msg.sender?.name && (
                            <p className="text-xs font-semibold text-accent-400 mb-1">{msg.sender.name}</p>
                          )}
                          <p className="text-sm">{msg.content}</p>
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

              {/* Input */}
              <form onSubmit={handleSend} className="px-4 py-3 border-t border-dark-800 flex items-center gap-3">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a message..."
                  className="input-field flex-1 !py-2.5 text-sm"
                />
                <button type="submit" disabled={!messageText.trim()} className="p-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl transition-colors disabled:opacity-50">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </form>
            </div>

            {/* Members sidebar */}
            {showMembers && (
              <div className="w-64 border-l border-dark-800 bg-dark-900/50 overflow-y-auto animate-slide-in-right">
                <div className="p-4 border-b border-dark-800">
                  <h3 className="font-semibold text-white text-sm">Members</h3>
                </div>
                <div className="p-2 space-y-1">
                  {(group.members || []).map((member) => (
                    <div key={member.userId?._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-800/50">
                      <Avatar src={member.userId?.avatar} name={member.userId?.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{member.userId?.name}</p>
                        <p className="text-xs text-dark-400">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetail;
