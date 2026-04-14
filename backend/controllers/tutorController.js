// controllers/tutorController.js - Tutor controller
const User = require('../models/User');
const TutorProfile = require('../models/TutorProfile');
const { calculateDistance } = require('../services/locationService');
const { getRecommendedTutors } = require('../services/recommendationService');
const { sanitizeUser } = require('../utils/helpers');

/**
 * @desc    Create or update tutor profile
 * @route   POST /api/tutors/profile
 * @access  Private (tutor only)
 */
const createOrUpdateProfile = async (req, res) => {
  try {
    const { subjects, experience, price, bio, availability, lat, lng } = req.body;

    // Update user location if provided
    if (lat !== undefined && lng !== undefined) {
      await User.findByIdAndUpdate(req.user._id, {
        location: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
      });
    }

    // Find existing profile or create new
    let profile = await TutorProfile.findOne({ userId: req.user._id });

    if (profile) {
      // Update existing
      if (subjects) profile.subjects = subjects;
      if (experience !== undefined) profile.experience = experience;
      if (price !== undefined) profile.price = price;
      if (bio !== undefined) profile.bio = bio;
      if (availability) profile.availability = availability;
      await profile.save();
    } else {
      // Create new
      profile = await TutorProfile.create({
        userId: req.user._id,
        subjects: subjects || ['General'],
        experience: experience || 0,
        price: price || 0,
        bio: bio || '',
        availability: availability || [],
      });
    }

    res.json({
      success: true,
      message: 'Tutor profile updated successfully',
      data: { profile },
    });
  } catch (error) {
    console.error('CreateOrUpdateProfile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get nearby tutors using geospatial query
 * @route   GET /api/tutors/nearby?lat=&lng=&radius=&sort=&subject=
 * @access  Public
 */
const getNearbyTutors = async (req, res) => {
  try {
    const {
      lat,
      lng,
      radius = 10, // Default 10km radius
      sort = 'distance', // distance, rating, price
      subject,
      page = 1,
      limit = 20,
    } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required',
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusInMeters = parseFloat(radius) * 1000;

    // MongoDB geospatial aggregation
    const pipeline = [
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          distanceField: 'distance',
          maxDistance: radiusInMeters,
          spherical: true,
          query: { role: 'tutor' },
        },
      },
      {
        $lookup: {
          from: 'tutorprofiles',
          localField: '_id',
          foreignField: 'userId',
          as: 'profile',
        },
      },
      { $unwind: '$profile' },
    ];

    // Filter by subject if provided
    if (subject) {
      pipeline.push({
        $match: {
          'profile.subjects': {
            $regex: new RegExp(subject, 'i'),
          },
        },
      });
    }

    // Sort
    let sortStage;
    switch (sort) {
      case 'rating':
        sortStage = { 'profile.rating': -1 };
        break;
      case 'price':
        sortStage = { 'profile.price': 1 };
        break;
      case 'price_desc':
        sortStage = { 'profile.price': -1 };
        break;
      default:
        sortStage = { distance: 1 };
    }
    pipeline.push({ $sort: sortStage });

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    pipeline.push({ $skip: skip }, { $limit: parseInt(limit) });

    // Project fields
    pipeline.push({
      $project: {
        password: 0,
        __v: 0,
      },
    });

    const tutors = await User.aggregate(pipeline);

    // Convert distance from meters to km
    const formattedTutors = tutors.map((tutor) => ({
      ...tutor,
      distance: Math.round((tutor.distance / 1000) * 10) / 10, // km, 1 decimal
    }));

    res.json({
      success: true,
      count: formattedTutors.length,
      data: formattedTutors,
    });
  } catch (error) {
    console.error('GetNearbyTutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get single tutor by ID
 * @route   GET /api/tutors/:id
 * @access  Public
 */
const getTutorById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'tutor') {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found',
      });
    }

    const profile = await TutorProfile.findOne({ userId: user._id });

    res.json({
      success: true,
      data: {
        tutor: sanitizeUser(user),
        profile,
      },
    });
  } catch (error) {
    console.error('GetTutorById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get all tutors (with optional filtering)
 * @route   GET /api/tutors
 * @access  Public
 */
const getAllTutors = async (req, res) => {
  try {
    const { subject, minPrice, maxPrice, minRating, page = 1, limit = 20 } = req.query;

    const query = {};
    if (subject) {
      query.subjects = { $regex: new RegExp(subject, 'i') };
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const profiles = await TutorProfile.find(query)
      .populate('userId', '-password -__v')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ rating: -1 });

    const total = await TutorProfile.countDocuments(query);

    res.json({
      success: true,
      count: profiles.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      data: profiles,
    });
  } catch (error) {
    console.error('GetAllTutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get recommended tutors for current student
 * @route   GET /api/tutors/recommended
 * @access  Private (student)
 */
const getRecommended = async (req, res) => {
  try {
    const recommendations = await getRecommendedTutors(req.user._id, 10);

    res.json({
      success: true,
      count: recommendations.length,
      data: recommendations,
    });
  } catch (error) {
    console.error('GetRecommended error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = {
  createOrUpdateProfile,
  getNearbyTutors,
  getTutorById,
  getAllTutors,
  getRecommended,
};
