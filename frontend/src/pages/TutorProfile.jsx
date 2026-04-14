// pages/TutorProfile.jsx - Tutor detail page
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import tutorService from '../services/tutorService';
import { createConversation } from '../store/slices/chatSlice';
import useAuth from '../hooks/useAuth';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import ReviewForm from '../components/review/ReviewForm';
import ReviewList from '../components/review/ReviewList';
import MapView from '../components/map/MapView';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const TutorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isStudent } = useAuth();
  const [tutor, setTutor] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    const fetchTutor = async () => {
      try {
        const response = await tutorService.getById(id);
        setTutor(response.data.data.tutor);
        setProfile(response.data.data.profile);
      } catch (err) {
        console.error('Failed to fetch tutor:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTutor();
  }, [id]);

  const handleMessage = async () => {
    try {
      const result = await dispatch(createConversation(tutor._id)).unwrap();
      navigate('/chat', { state: { conversationId: result._id } });
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" text="Loading tutor profile..." />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-4xl mb-3">😔</p>
          <p className="text-white font-semibold">Tutor not found</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'about', label: 'About' },
    { key: 'reviews', label: `Reviews (${profile?.totalReviews || 0})` },
    { key: 'location', label: 'Location' },
  ];

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Profile Header */}
        <div className="glass-card p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <Avatar src={tutor.avatar} name={tutor.name} size="xl" isOnline={tutor.isOnline} showStatus />

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{tutor.name}</h1>
                {tutor.isOnline && <span className="badge-success">Online</span>}
              </div>

              <div className="flex items-center gap-2 mb-3">
                <StarRating rating={profile?.rating || 0} readonly size="md" />
                <span className="text-dark-400 text-sm">({profile?.totalReviews || 0} reviews)</span>
              </div>

              {/* Subjects */}
              <div className="flex flex-wrap gap-2 mb-4">
                {(profile?.subjects || []).map((subject) => (
                  <span key={subject} className="badge-primary">{subject}</span>
                ))}
              </div>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2 text-dark-300">
                  <span className="text-lg">💰</span>
                  <span>₹{profile?.price || 0}/hr</span>
                </div>
                <div className="flex items-center gap-2 text-dark-300">
                  <span className="text-lg">📚</span>
                  <span>{profile?.experience || 0} years experience</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            {user && user._id !== tutor._id && (
              <div className="flex flex-col gap-3 sm:items-end w-full sm:w-auto">
                <button onClick={handleMessage} className="btn-primary w-full sm:w-auto">
                  💬 Message
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-dark-900 rounded-xl p-1 border border-dark-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'about' && (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Bio */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-3">About</h3>
                <p className="text-dark-300 leading-relaxed">
                  {profile?.bio || 'No bio provided yet.'}
                </p>
              </div>

              {/* Availability */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Availability</h3>
                {(profile?.availability || []).length === 0 ? (
                  <p className="text-dark-400 text-sm">No availability set</p>
                ) : (
                  <div className="space-y-2">
                    {profile.availability.map((slot, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-dark-800/50 rounded-xl">
                        <span className="text-sm font-medium text-white">{slot.day}</span>
                        <span className="text-sm text-primary-400">
                          {slot.startTime} — {slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ReviewList tutorId={tutor._id} />
              </div>
              {isStudent && (
                <div>
                  <ReviewForm tutorId={tutor._id} onReviewSubmitted={() => window.location.reload()} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'location' && (
            <div className="h-[500px]">
              <MapView
                tutors={[{ ...tutor, profile, userId: tutor }]}
                center={tutor.location?.coordinates ? [tutor.location.coordinates[1], tutor.location.coordinates[0]] : null}
                zoom={14}
                className="h-full"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TutorProfile;
