// components/review/ReviewList.jsx - List of reviews for a tutor
import { useState, useEffect } from 'react';
import reviewService from '../../services/reviewService';
import Avatar from '../ui/Avatar';
import StarRating from '../ui/StarRating';
import { timeAgo } from '../../utils/helpers';
import LoadingSpinner from '../ui/LoadingSpinner';

const ReviewList = ({ tutorId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await reviewService.getTutorReviews(tutorId);
        setReviews(response.data.data);
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    if (tutorId) fetchReviews();
  }, [tutorId]);

  if (loading) return <LoadingSpinner text="Loading reviews..." />;

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-dark-400">
        <p className="text-3xl mb-2">📝</p>
        <p className="text-sm">No reviews yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review._id} className="glass-card p-4">
          <div className="flex items-start gap-3">
            <Avatar src={review.student?.avatar} name={review.student?.name} size="sm" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-white">{review.student?.name}</p>
                <p className="text-xs text-dark-500">{timeAgo(review.createdAt)}</p>
              </div>
              <StarRating rating={review.rating} readonly size="sm" />
              {review.comment && (
                <p className="text-sm text-dark-300 mt-2">{review.comment}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReviewList;
