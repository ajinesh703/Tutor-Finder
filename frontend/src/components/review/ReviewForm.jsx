// components/review/ReviewForm.jsx - Review submission form
import { useState } from 'react';
import StarRating from '../ui/StarRating';
import reviewService from '../../services/reviewService';

const ReviewForm = ({ tutorId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await reviewService.create({ tutorId, rating, comment });
      setSuccess(true);
      setRating(0);
      setComment('');
      onReviewSubmitted?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="glass-card p-6 text-center">
        <div className="text-4xl mb-3">✨</div>
        <p className="text-white font-semibold">Review submitted!</p>
        <p className="text-dark-400 text-sm mt-1">Thank you for your feedback</p>
        <button onClick={() => setSuccess(false)} className="btn-ghost text-sm mt-3">
          Write another review
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Write a Review</h3>

      <div className="mb-4">
        <label className="input-label">Rating</label>
        <StarRating rating={rating} onRate={setRating} size="lg" />
      </div>

      <div className="mb-4">
        <label className="input-label">Comment (optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          rows={3}
          maxLength={500}
          className="input-field resize-none"
        />
        <p className="text-xs text-dark-500 mt-1">{comment.length}/500</p>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-3">{error}</p>
      )}

      <button type="submit" disabled={loading || rating === 0} className="btn-primary w-full">
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
};

export default ReviewForm;
