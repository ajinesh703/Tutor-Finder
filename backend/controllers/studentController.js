// controllers/studentController.js - Student controller
const User = require('../models/User');
const { sanitizeUser, getFileUrl } = require('../utils/helpers');

/**
 * @desc    Update student profile
 * @route   PUT /api/students/profile
 * @access  Private (student only)
 */
const updateStudentProfile = async (req, res) => {
  try {
    const { name, interests, preferredSubjects, lat, lng } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (interests) updateData.interests = interests;
    if (preferredSubjects) updateData.preferredSubjects = preferredSubjects;
    if (lat !== undefined && lng !== undefined) {
      updateData.location = {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
      };
    }

    // Handle avatar upload
    if (req.file) {
      updateData.avatar = getFileUrl(req.file, req);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error('UpdateStudentProfile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get student profile by ID
 * @route   GET /api/students/:id
 * @access  Public
 */
const getStudentById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    console.error('GetStudentById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { updateStudentProfile, getStudentById };
