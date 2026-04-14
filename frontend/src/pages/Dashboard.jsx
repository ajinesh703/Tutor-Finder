// pages/Dashboard.jsx - Unified dashboard for students and tutors
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import useAuth from '../hooks/useAuth';
import { getMe } from '../store/slices/authSlice';
import { fetchConversations } from '../store/slices/chatSlice';
import { fetchGroups } from '../store/slices/groupSlice';
import { fetchRecommended } from '../store/slices/tutorSlice';
import TutorCard from '../components/tutor/TutorCard';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { timeAgo } from '../utils/helpers';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user, isTutor, isStudent, tutorProfile } = useAuth();
  const { conversations } = useSelector((state) => state.chat);
  const { myGroups } = useSelector((state) => state.groups);
  const { recommended } = useSelector((state) => state.tutors);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dispatch(getMe()),
      dispatch(fetchConversations()),
      dispatch(fetchGroups()),
      isStudent && dispatch(fetchRecommended()),
    ].filter(Boolean)).finally(() => setLoading(false));
  }, [dispatch, isStudent]);

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Welcome Header */}
        <div className="glass-card p-6 sm:p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-500/10 to-accent-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Avatar src={user?.avatar} name={user?.name} size="xl" isOnline showStatus />
            <div>
              <p className="text-dark-400 text-sm">Welcome back,</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{user?.name} 👋</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className={`badge ${isTutor ? 'badge-accent' : 'badge-primary'}`}>
                  {isTutor ? '👨‍🏫 Tutor' : '🎓 Student'}
                </span>
                {isTutor && tutorProfile && (
                  <div className="flex items-center gap-2">
                    <StarRating rating={tutorProfile.rating || 0} readonly size="sm" />
                    <span className="text-xs text-dark-400">({tutorProfile.totalReviews || 0})</span>
                  </div>
                )}
              </div>
            </div>
            <div className="sm:ml-auto flex gap-3">
              <Link to="/profile" className="btn-secondary text-sm">Edit Profile</Link>
              <Link to="/find-tutors" className="btn-primary text-sm">
                {isTutor ? 'View Tutors' : '🔍 Find Tutors'}
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Conversations', value: conversations.length, icon: '💬', color: 'primary' },
            { label: 'Groups', value: myGroups.length, icon: '👥', color: 'accent' },
            ...(isTutor
              ? [
                  { label: 'Rating', value: tutorProfile?.rating?.toFixed(1) || '0', icon: '⭐', color: 'amber' },
                  { label: 'Reviews', value: tutorProfile?.totalReviews || 0, icon: '📝', color: 'emerald' },
                ]
              : [
                  { label: 'Recommended', value: recommended.length, icon: '🤖', color: 'amber' },
                  { label: 'Subjects', value: user?.preferredSubjects?.length || 0, icon: '📚', color: 'emerald' },
                ]),
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 text-center">
              <p className="text-2xl mb-1">{stat.icon}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-dark-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Conversations */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Recent Conversations</h2>
              <Link to="/chat" className="text-sm text-primary-400 hover:text-primary-300">View All →</Link>
            </div>
            <div className="space-y-3">
              {conversations.length === 0 ? (
                <div className="glass-card p-8 text-center">
                  <p className="text-3xl mb-2">💬</p>
                  <p className="text-dark-400 text-sm">No conversations yet</p>
                </div>
              ) : (
                conversations.slice(0, 5).map((conv) => {
                  const other = conv.participants?.find((p) => p._id !== user?._id);
                  if (!other) return null;
                  return (
                    <Link key={conv._id} to="/chat" state={{ conversationId: conv._id }} className="glass-card-hover p-4 flex items-center gap-3 block">
                      <Avatar src={other.avatar} name={other.name} size="md" isOnline={other.isOnline} showStatus />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-white truncate">{other.name}</h3>
                          <span className="text-xs text-dark-500">{timeAgo(conv.updatedAt)}</span>
                        </div>
                        <p className="text-xs text-dark-400 truncate mt-0.5">
                          {conv.lastMessage?.content || 'Start chatting'}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Groups */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">My Groups</h2>
              <Link to="/groups" className="text-sm text-primary-400 hover:text-primary-300">View All →</Link>
            </div>
            <div className="space-y-3">
              {myGroups.length === 0 ? (
                <div className="glass-card p-8 text-center">
                  <p className="text-3xl mb-2">👥</p>
                  <p className="text-dark-400 text-sm">No groups joined</p>
                </div>
              ) : (
                myGroups.slice(0, 4).map((group) => (
                  <Link key={group._id} to={`/groups/${group._id}`} className="glass-card-hover p-4 flex items-center gap-3 block">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-xl flex items-center justify-center shrink-0">
                      👥
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">{group.name}</h3>
                      <p className="text-xs text-dark-400">{group.members?.length || 0} members</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recommended Tutors (Students only) */}
        {isStudent && recommended.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">🤖 Recommended for You</h2>
                <p className="text-xs text-dark-400">AI-powered tutor recommendations based on your interests</p>
              </div>
              <Link to="/find-tutors" className="text-sm text-primary-400 hover:text-primary-300">View All →</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.slice(0, 3).map((rec) => (
                <TutorCard key={rec.tutor._id} tutor={{ ...rec.tutor, profile: rec.profile, distance: rec.distance }} showDistance />
              ))}
            </div>
          </div>
        )}

        {/* Tutor-specific: Profile completeness */}
        {isTutor && tutorProfile && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-white mb-4">📊 Your Tutor Profile</h2>
            <div className="glass-card p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-dark-400 mb-1">Subjects</p>
                  <div className="flex flex-wrap gap-1">
                    {tutorProfile.subjects?.map((s) => (
                      <span key={s} className="badge-primary text-[10px]">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-dark-400 mb-1">Price/Hour</p>
                  <p className="text-lg font-bold text-white">₹{tutorProfile.price}</p>
                </div>
                <div>
                  <p className="text-xs text-dark-400 mb-1">Experience</p>
                  <p className="text-lg font-bold text-white">{tutorProfile.experience} years</p>
                </div>
                <div>
                  <p className="text-xs text-dark-400 mb-1">Availability</p>
                  <p className="text-lg font-bold text-white">{tutorProfile.availability?.length || 0} slots</p>
                </div>
              </div>
              <Link to="/profile" className="btn-secondary text-sm mt-4 inline-block">
                Edit Profile →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
