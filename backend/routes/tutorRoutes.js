// routes/tutorRoutes.js - Tutor routes
const express = require('express');
const router = express.Router();
const {
  createOrUpdateProfile,
  getNearbyTutors,
  getTutorById,
  getAllTutors,
  getRecommended,
} = require('../controllers/tutorController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { tutorProfileSchema } = require('../validators/tutorValidator');

// Public routes
router.get('/nearby', getNearbyTutors);
router.get('/', getAllTutors);
router.get('/:id', getTutorById);

// Protected routes
router.post('/profile', protect, authorize('tutor'), createOrUpdateProfile);
router.get('/recommended/list', protect, authorize('student'), getRecommended);

module.exports = router;
