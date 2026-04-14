// models/TutorProfile.js - Extended profile for tutors
const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: {
      type: String, // Format: "09:00"
      required: true,
    },
    endTime: {
      type: String, // Format: "17:00"
      required: true,
    },
  },
  { _id: false }
);

const tutorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    subjects: {
      type: [String],
      required: [true, 'At least one subject is required'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one subject must be provided',
      },
    },
    experience: {
      type: Number, // Years of experience
      default: 0,
      min: 0,
    },
    price: {
      type: Number, // Price per hour
      required: [true, 'Price per hour is required'],
      min: 0,
    },
    availability: {
      type: [availabilitySchema],
      default: [],
    },
    bio: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('TutorProfile', tutorProfileSchema);
