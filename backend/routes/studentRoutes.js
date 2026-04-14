// routes/studentRoutes.js - Student routes
const express = require('express');
const router = express.Router();
const { updateStudentProfile, getStudentById } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Public routes
router.get('/:id', getStudentById);

// Protected routes
router.put('/profile', protect, authorize('student'), uploadSingle, updateStudentProfile);

module.exports = router;
