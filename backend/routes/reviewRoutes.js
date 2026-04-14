// routes/reviewRoutes.js - Review routes
const express = require('express');
const router = express.Router();
const { createReview, getTutorReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createReviewSchema } = require('../validators/reviewValidator');

// Public route
router.get('/tutor/:tutorId', getTutorReviews);

// Protected route (students only)
router.post('/', protect, authorize('student'), validate(createReviewSchema), createReview);

module.exports = router;
