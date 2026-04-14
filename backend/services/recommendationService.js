// services/recommendationService.js - AI-based tutor recommendation
const TutorProfile = require('../models/TutorProfile');
const User = require('../models/User');
const { calculateDistance } = require('./locationService');

/**
 * Get recommended tutors for a student based on multiple factors:
 * - Distance (closer = better)
 * - Rating (higher = better)
 * - Price match (affordable = better for students)
 * - Subject match (matching interests = better)
 *
 * Each factor gets a weighted score, producing a final recommendation score.
 */
const getRecommendedTutors = async (studentId, limit = 10) => {
  try {
    const student = await User.findById(studentId);
    if (!student) return [];

    const [studentLng, studentLat] = student.location.coordinates;

    // Get all tutors with profiles
    const tutorProfiles = await TutorProfile.find().populate('userId');

    // Score each tutor
    const scoredTutors = tutorProfiles
      .filter((tp) => tp.userId) // Filter out orphaned profiles
      .map((profile) => {
        const tutor = profile.userId;
        const [tutorLng, tutorLat] = tutor.location.coordinates;

        // Distance score (0-30 points, closer = higher)
        const distance = calculateDistance(studentLat, studentLng, tutorLat, tutorLng);
        const distanceScore = Math.max(0, 30 - distance * 2); // Lose 2 points per km

        // Rating score (0-30 points)
        const ratingScore = (profile.rating / 5) * 30;

        // Price score (0-20 points, lower = higher score)
        const maxPrice = 5000;
        const priceScore = Math.max(0, 20 - (profile.price / maxPrice) * 20);

        // Subject match score (0-20 points)
        const studentInterests = student.interests || student.preferredSubjects || [];
        const matchingSubjects = profile.subjects.filter((s) =>
          studentInterests.some(
            (i) => i.toLowerCase() === s.toLowerCase()
          )
        );
        const subjectScore =
          studentInterests.length > 0
            ? (matchingSubjects.length / studentInterests.length) * 20
            : 10; // Default 10 if no preferences set

        const totalScore = distanceScore + ratingScore + priceScore + subjectScore;

        return {
          tutor: {
            _id: tutor._id,
            name: tutor.name,
            email: tutor.email,
            avatar: tutor.avatar,
            location: tutor.location,
            isOnline: tutor.isOnline,
          },
          profile: {
            subjects: profile.subjects,
            experience: profile.experience,
            price: profile.price,
            rating: profile.rating,
            totalReviews: profile.totalReviews,
            bio: profile.bio,
            availability: profile.availability,
          },
          distance: Math.round(distance * 10) / 10, // Round to 1 decimal
          score: Math.round(totalScore * 10) / 10,
        };
      });

    // Sort by score (highest first) and return top N
    return scoredTutors
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  } catch (error) {
    console.error('Recommendation error:', error);
    return [];
  }
};

module.exports = { getRecommendedTutors };
