// seed/seedData.js - Generate sample test data
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const TutorProfile = require('../models/TutorProfile');
const Group = require('../models/Group');
const Review = require('../models/Review');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');

// Sample tutor data near New Delhi, India
const tutors = [
  {
    name: 'Dr. Priya Sharma',
    email: 'priya.sharma@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.2090, 28.6139] }, // Central Delhi
    profile: {
      subjects: ['Mathematics', 'Physics'],
      experience: 8,
      price: 500,
      bio: 'Experienced mathematics tutor with PhD from IIT Delhi. Specializing in calculus, linear algebra, and competitive exam preparation.',
      availability: [
        { day: 'Monday', startTime: '09:00', endTime: '17:00' },
        { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
        { day: 'Friday', startTime: '10:00', endTime: '15:00' },
      ],
    },
  },
  {
    name: 'Rahul Verma',
    email: 'rahul.verma@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.2273, 28.6353] }, // Connaught Place
    profile: {
      subjects: ['English', 'History', 'Political Science'],
      experience: 5,
      price: 350,
      bio: 'English literature graduate from St. Stephens. Expert in essay writing, comprehension, and humanities subjects.',
      availability: [
        { day: 'Tuesday', startTime: '10:00', endTime: '18:00' },
        { day: 'Thursday', startTime: '10:00', endTime: '18:00' },
        { day: 'Saturday', startTime: '09:00', endTime: '13:00' },
      ],
    },
  },
  {
    name: 'Ananya Patel',
    email: 'ananya.patel@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.1855, 28.5672] }, // South Delhi
    profile: {
      subjects: ['Chemistry', 'Biology'],
      experience: 6,
      price: 450,
      bio: 'MBBS graduate offering biology and chemistry tuition for NEET/AIIMS aspirants. 95+ percentile students consistently.',
      availability: [
        { day: 'Monday', startTime: '14:00', endTime: '20:00' },
        { day: 'Tuesday', startTime: '14:00', endTime: '20:00' },
        { day: 'Thursday', startTime: '14:00', endTime: '20:00' },
      ],
    },
  },
  {
    name: 'Vikram Singh',
    email: 'vikram.singh@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.3266, 28.5830] }, // Noida
    profile: {
      subjects: ['Computer Science', 'Programming', 'Web Development'],
      experience: 10,
      price: 800,
      bio: 'Senior software engineer turned tutor. Teaching Python, JavaScript, React, Data Structures & Algorithms.',
      availability: [
        { day: 'Saturday', startTime: '09:00', endTime: '18:00' },
        { day: 'Sunday', startTime: '09:00', endTime: '18:00' },
      ],
    },
  },
  {
    name: 'Meera Krishnan',
    email: 'meera.krishnan@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.0688, 28.4595] }, // Gurgaon
    profile: {
      subjects: ['Music', 'Hindi', 'Sanskrit'],
      experience: 12,
      price: 600,
      bio: 'Classical music teacher (Hindustani vocal). Also teaching Hindi and Sanskrit for CBSE/ICSE boards.',
      availability: [
        { day: 'Monday', startTime: '08:00', endTime: '12:00' },
        { day: 'Wednesday', startTime: '08:00', endTime: '12:00' },
        { day: 'Friday', startTime: '08:00', endTime: '12:00' },
        { day: 'Saturday', startTime: '10:00', endTime: '16:00' },
      ],
    },
  },
  {
    name: 'Arjun Reddy',
    email: 'arjun.reddy@example.com',
    password: 'password123',
    role: 'tutor',
    avatar: '',
    location: { type: 'Point', coordinates: [77.2315, 28.6517] }, // North Delhi
    profile: {
      subjects: ['Mathematics', 'Economics', 'Statistics'],
      experience: 4,
      price: 300,
      bio: 'Economics masters from Delhi School of Economics. Making math and statistics easy with real-world examples.',
      availability: [
        { day: 'Monday', startTime: '16:00', endTime: '21:00' },
        { day: 'Tuesday', startTime: '16:00', endTime: '21:00' },
        { day: 'Wednesday', startTime: '16:00', endTime: '21:00' },
        { day: 'Thursday', startTime: '16:00', endTime: '21:00' },
      ],
    },
  },
];

// Sample student data
const students = [
  {
    name: 'Amit Kumar',
    email: 'amit.kumar@example.com',
    password: 'password123',
    role: 'student',
    location: { type: 'Point', coordinates: [77.2167, 28.6333] },
    interests: ['Mathematics', 'Physics', 'Computer Science'],
    preferredSubjects: ['Mathematics', 'Physics'],
  },
  {
    name: 'Sneha Gupta',
    email: 'sneha.gupta@example.com',
    password: 'password123',
    role: 'student',
    location: { type: 'Point', coordinates: [77.1945, 28.6100] },
    interests: ['Biology', 'Chemistry'],
    preferredSubjects: ['Biology', 'Chemistry'],
  },
  {
    name: 'Ravi Joshi',
    email: 'ravi.joshi@example.com',
    password: 'password123',
    role: 'student',
    location: { type: 'Point', coordinates: [77.2800, 28.6200] },
    interests: ['English', 'History', 'Economics'],
    preferredSubjects: ['English', 'Economics'],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');

    // Clear all collections
    await User.deleteMany({});
    await TutorProfile.deleteMany({});
    await Group.deleteMany({});
    await Review.deleteMany({});
    await Conversation.deleteMany({});
    await Notification.deleteMany({});

    console.log('👩‍🏫 Creating tutors...');
    const createdTutors = [];
    for (const tutorData of tutors) {
      const { profile, ...userData } = tutorData;
      const user = await User.create(userData);

      const tutorProfile = await TutorProfile.create({
        userId: user._id,
        ...profile,
      });

      createdTutors.push({ user, profile: tutorProfile });
    }

    console.log('👩‍🎓 Creating students...');
    const createdStudents = [];
    for (const studentData of students) {
      const user = await User.create(studentData);
      createdStudents.push(user);
    }

    console.log('⭐ Creating sample reviews...');
    const reviewsData = [
      { studentIdx: 0, tutorIdx: 0, rating: 5, comment: 'Amazing teacher! Made calculus so easy to understand.' },
      { studentIdx: 1, tutorIdx: 0, rating: 4, comment: 'Very knowledgeable and patient.' },
      { studentIdx: 0, tutorIdx: 1, rating: 4, comment: 'Great for English literature preparation.' },
      { studentIdx: 2, tutorIdx: 1, rating: 5, comment: 'Best English tutor in Delhi!' },
      { studentIdx: 1, tutorIdx: 2, rating: 5, comment: 'Excellent NEET preparation guidance.' },
      { studentIdx: 0, tutorIdx: 3, rating: 5, comment: 'Learned React in just 2 weeks. Highly recommend!' },
      { studentIdx: 2, tutorIdx: 5, rating: 4, comment: 'Very practical approach to economics.' },
    ];

    for (const rd of reviewsData) {
      await Review.create({
        student: createdStudents[rd.studentIdx]._id,
        tutor: createdTutors[rd.tutorIdx].user._id,
        rating: rd.rating,
        comment: rd.comment,
      });
    }

    // Update tutor ratings
    for (const ct of createdTutors) {
      const reviews = await Review.find({ tutor: ct.user._id });
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
        await TutorProfile.findByIdAndUpdate(ct.profile._id, {
          rating: Math.round(avgRating * 10) / 10,
          totalReviews: reviews.length,
        });
      }
    }

    console.log('👥 Creating sample group...');
    const groupConversation = await Conversation.create({
      participants: [
        createdStudents[0]._id,
        createdStudents[1]._id,
        createdTutors[0].user._id,
      ],
      isGroup: true,
    });

    const group = await Group.create({
      name: 'Mathematics Study Group',
      description: 'A group for mathematics enthusiasts to learn and discuss problems together.',
      admin: createdTutors[0].user._id,
      members: [
        { userId: createdTutors[0].user._id, role: 'admin' },
        { userId: createdStudents[0]._id, role: 'member' },
        { userId: createdStudents[1]._id, role: 'member' },
      ],
      conversationId: groupConversation._id,
    });

    groupConversation.groupId = group._id;
    await groupConversation.save();

    console.log(`
  ╔══════════════════════════════════════════╗
  ║       ✅ Database Seeded Successfully    ║
  ╠══════════════════════════════════════════╣
  ║  👩‍🏫 Tutors:    ${createdTutors.length}                         ║
  ║  👩‍🎓 Students:  ${createdStudents.length}                         ║
  ║  ⭐ Reviews:   ${reviewsData.length}                         ║
  ║  👥 Groups:    1                         ║
  ╠══════════════════════════════════════════╣
  ║  Login Credentials (all users):          ║
  ║  Password: password123                   ║
  ╚══════════════════════════════════════════╝
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
