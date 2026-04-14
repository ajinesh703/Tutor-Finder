// controllers/reviewController.js - Review controller
const Review = require('../models/Review');
const TutorProfile = require('../models/TutorProfile');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { getIO, getOnlineUsers } = require('../config/socket');

/**
 * @desc    Create a review for a tutor
 * @route   POST /api/reviews
 * @access  Private (student only)
 */
const createReview = async (req, res) => {
  try {
    const { tutorId, rating, comment } = req.body;

    // Verify tutor exists
    const tutor = await User.findById(tutorId);
    if (!tutor || tutor.role !== 'tutor') {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found',
      });
    }

    // Check for duplicate review
    const existingReview = await Review.findOne({
      student: req.user._id,
      tutor: tutorId,
    });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this tutor. You can update your existing review.',
      });
    }

    // Create review
    const review = await Review.create({
      student: req.user._id,
      tutor: tutorId,
      rating,
      comment: comment || '',
    });

    // Update tutor's average rating
    const reviews = await Review.find({ tutor: tutorId });
    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await TutorProfile.findOneAndUpdate(
      { userId: tutorId },
      {
        rating: Math.round(avgRating * 10) / 10,
        totalReviews: reviews.length,
      }
    );

    // Notify tutor
    await Notification.create({
      recipient: tutorId,
      type: 'review',
      title: 'New Review',
      content: `${req.user.name} gave you ${rating} stars`,
      relatedId: review._id,
    });

    // Emit notification
    try {
      const io = getIO();
      const onlineUsers = getOnlineUsers();
      const tutorSocketId = onlineUsers.get(tutorId);
      if (tutorSocketId) {
        io.to(tutorSocketId).emit('notification', {
          type: 'review',
          title: 'New Review',
          content: `${req.user.name} gave you ${rating} stars`,
          relatedId: review._id,
        });
      }
    } catch (e) { /* socket not init */ }

    await review.populate('student', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    console.error('CreateReview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get all reviews for a tutor
 * @route   GET /api/reviews/tutor/:tutorId
 * @access  Public
 */
const getTutorReviews = async (req, res) => {
  try {
    const { tutorId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ tutor: tutorId })
      .populate('student', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ tutor: tutorId });

    res.json({
      success: true,
      count: reviews.length,
      total,
      data: reviews,
    });
  } catch (error) {
    console.error('GetTutorReviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { createReview, getTutorReviews };
