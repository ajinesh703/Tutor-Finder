// components/notification/NotificationBell.jsx - Notification bell with dropdown
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markAsRead, markAllAsRead } from '../../store/slices/notificationSlice';
import { timeAgo } from '../../utils/helpers';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const getIcon = (type) => {
    switch (type) {
      case 'message': return '💬';
      case 'group_join': return '👥';
      case 'group_invite': return '📨';
      case 'review': return '⭐';
      default: return '🔔';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-dark-400 hover:text-white hover:bg-dark-800/50 rounded-xl transition-all"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce-subtle">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[-1]" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 top-full mt-2 w-80 glass-card animate-fade-in overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={() => dispatch(markAllAsRead())}
                  className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center text-dark-400 text-sm">
                  No notifications yet
                </div>
              ) : (
                items.slice(0, 10).map((notification) => (
                  <div
                    key={notification._id}
                    onClick={() => !notification.read && dispatch(markAsRead(notification._id))}
                    className={`px-4 py-3 flex items-start gap-3 hover:bg-dark-800/50 transition-colors cursor-pointer border-b border-dark-800/50 last:border-0 ${
                      !notification.read ? 'bg-primary-500/5' : ''
                    }`}
                  >
                    <span className="text-lg mt-0.5">{getIcon(notification.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!notification.read ? 'text-white font-medium' : 'text-dark-300'}`}>
                        {notification.title}
                      </p>
                      {notification.content && (
                        <p className="text-xs text-dark-400 mt-0.5 truncate">{notification.content}</p>
                      )}
                      <p className="text-xs text-dark-500 mt-1">{timeAgo(notification.createdAt)}</p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 shrink-0"></div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
