// components/tutor/TutorCard.jsx - Tutor card for list views
import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import StarRating from '../ui/StarRating';

const TutorCard = ({ tutor, showDistance = false }) => {
  // Handle both direct tutor objects and nested profile objects
  const user = tutor.userId || tutor;
  const profile = tutor.profile || tutor;
  const distance = tutor.distance;
  const name = user.name || tutor.name;
  const avatar = user.avatar || tutor.avatar;
  const userId = user._id || tutor._id;

  return (
    <Link
      to={`/tutor/${userId}`}
      className="glass-card-hover p-5 block group"
    >
      <div className="flex items-start gap-4">
        <Avatar src={avatar} name={name} size="lg" isOnline={user.isOnline} showStatus />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors truncate">
              {name}
            </h3>
            {user.isOnline && (
              <span className="badge-success text-[10px]">Online</span>
            )}
          </div>

          <div className="flex items-center gap-2 mb-2">
            <StarRating rating={profile.rating || 0} readonly size="sm" />
            <span className="text-xs text-dark-400">
              ({profile.totalReviews || 0} reviews)
            </span>
          </div>

          {/* Subjects */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(profile.subjects || []).slice(0, 3).map((subject) => (
              <span key={subject} className="badge-primary text-[10px]">
                {subject}
              </span>
            ))}
            {(profile.subjects || []).length > 3 && (
              <span className="badge text-[10px] bg-dark-700 text-dark-300">
                +{profile.subjects.length - 3} more
              </span>
            )}
          </div>

          {/* Info row */}
          <div className="flex items-center gap-4 text-sm text-dark-400">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              ₹{profile.price || 0}/hr
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {profile.experience || 0} yrs exp
            </span>
            {showDistance && distance !== undefined && (
              <span className="flex items-center gap-1 text-primary-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {distance} km
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TutorCard;
