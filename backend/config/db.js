// config/db.js - MongoDB connection configuration
// Supports local MongoDB, MongoDB Atlas, and file-persisted fallback (mongodb-memory-server)
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let mongoServer; // Reference for memory server cleanup

const connectDB = async () => {
  try {
    // First try the configured MONGODB_URI
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000, // Fail fast if no local MongoDB
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️  Could not connect to ${process.env.MONGODB_URI}: ${error.message}`);
    console.log('🔄 Starting persistent local MongoDB (mongodb-memory-server with disk storage)...');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');

      // Create a persistent data directory inside the backend folder
      const dbPath = path.join(__dirname, '..', '.mongo-data');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      mongoServer = await MongoMemoryServer.create({
        instance: {
          dbPath: dbPath,        // Persist data to disk
          storageEngine: 'wiredTiger', // Use WiredTiger for durability
        },
      });

      const memUri = mongoServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`✅ Persistent Local MongoDB Connected: ${conn.connection.host}`);
      console.log(`📁 Data directory: ${dbPath}`);
      console.log('💾 Data will persist across server restarts.');

      // Auto-seed if database is empty (first run)
      const User = require('../models/User');
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('📦 Empty database detected — auto-seeding demo data...');
        await runSeed();
      }
    } catch (memError) {
      console.error(`❌ Failed to start local MongoDB: ${memError.message}`);
      process.exit(1);
    }
  }
};

/**
 * Auto-seed the database with demo data (inline version of seed/seedData.js)
 */
async function runSeed() {
  try {
    const User = require('../models/User');
    const TutorProfile = require('../models/TutorProfile');
    const Group = require('../models/Group');
    const Review = require('../models/Review');
    const Conversation = require('../models/Conversation');

    // Sample tutors
    const tutors = [
      {
        name: 'Dr. Priya Sharma', email: 'priya.sharma@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.2090, 28.6139] },
        profile: { subjects: ['Mathematics', 'Physics'], experience: 8, price: 500, bio: 'Experienced mathematics tutor with PhD from IIT Delhi.', availability: [{ day: 'Monday', startTime: '09:00', endTime: '17:00' }, { day: 'Wednesday', startTime: '09:00', endTime: '17:00' }, { day: 'Friday', startTime: '10:00', endTime: '15:00' }] },
      },
      {
        name: 'Rahul Verma', email: 'rahul.verma@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.2273, 28.6353] },
        profile: { subjects: ['English', 'History', 'Political Science'], experience: 5, price: 350, bio: 'English literature graduate from St. Stephens.', availability: [{ day: 'Tuesday', startTime: '10:00', endTime: '18:00' }, { day: 'Thursday', startTime: '10:00', endTime: '18:00' }] },
      },
      {
        name: 'Ananya Patel', email: 'ananya.patel@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.1855, 28.5672] },
        profile: { subjects: ['Chemistry', 'Biology'], experience: 6, price: 450, bio: 'MBBS graduate offering NEET/AIIMS preparation.', availability: [{ day: 'Monday', startTime: '14:00', endTime: '20:00' }, { day: 'Tuesday', startTime: '14:00', endTime: '20:00' }] },
      },
      {
        name: 'Vikram Singh', email: 'vikram.singh@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.3266, 28.5830] },
        profile: { subjects: ['Computer Science', 'Programming', 'Web Development'], experience: 10, price: 800, bio: 'Senior software engineer turned tutor.', availability: [{ day: 'Saturday', startTime: '09:00', endTime: '18:00' }, { day: 'Sunday', startTime: '09:00', endTime: '18:00' }] },
      },
      {
        name: 'Meera Krishnan', email: 'meera.krishnan@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.0688, 28.4595] },
        profile: { subjects: ['Music', 'Hindi', 'Sanskrit'], experience: 12, price: 600, bio: 'Classical music teacher (Hindustani vocal).', availability: [{ day: 'Monday', startTime: '08:00', endTime: '12:00' }, { day: 'Wednesday', startTime: '08:00', endTime: '12:00' }] },
      },
      {
        name: 'Arjun Reddy', email: 'arjun.reddy@example.com', password: 'password123', role: 'tutor',
        location: { type: 'Point', coordinates: [77.2315, 28.6517] },
        profile: { subjects: ['Mathematics', 'Economics', 'Statistics'], experience: 4, price: 300, bio: 'Economics masters from Delhi School of Economics.', availability: [{ day: 'Monday', startTime: '16:00', endTime: '21:00' }, { day: 'Tuesday', startTime: '16:00', endTime: '21:00' }] },
      },
    ];

    const students = [
      { name: 'Amit Kumar', email: 'amit.kumar@example.com', password: 'password123', role: 'student', location: { type: 'Point', coordinates: [77.2167, 28.6333] }, interests: ['Mathematics', 'Physics', 'Computer Science'], preferredSubjects: ['Mathematics', 'Physics'] },
      { name: 'Sneha Gupta', email: 'sneha.gupta@example.com', password: 'password123', role: 'student', location: { type: 'Point', coordinates: [77.1945, 28.6100] }, interests: ['Biology', 'Chemistry'], preferredSubjects: ['Biology', 'Chemistry'] },
      { name: 'Ravi Joshi', email: 'ravi.joshi@example.com', password: 'password123', role: 'student', location: { type: 'Point', coordinates: [77.2800, 28.6200] }, interests: ['English', 'History', 'Economics'], preferredSubjects: ['English', 'Economics'] },
    ];

    const createdTutors = [];
    for (const tutorData of tutors) {
      const { profile, ...userData } = tutorData;
      const user = await User.create(userData);
      const tutorProfile = await TutorProfile.create({ userId: user._id, ...profile });
      createdTutors.push({ user, profile: tutorProfile });
    }

    const createdStudents = [];
    for (const studentData of students) {
      const user = await User.create(studentData);
      createdStudents.push(user);
    }

    // Create reviews
    const reviewsData = [
      { studentIdx: 0, tutorIdx: 0, rating: 5, comment: 'Amazing teacher! Made calculus so easy.' },
      { studentIdx: 1, tutorIdx: 0, rating: 4, comment: 'Very knowledgeable and patient.' },
      { studentIdx: 0, tutorIdx: 1, rating: 4, comment: 'Great for English literature.' },
      { studentIdx: 2, tutorIdx: 1, rating: 5, comment: 'Best English tutor in Delhi!' },
      { studentIdx: 1, tutorIdx: 2, rating: 5, comment: 'Excellent NEET preparation guidance.' },
      { studentIdx: 0, tutorIdx: 3, rating: 5, comment: 'Learned React in just 2 weeks!' },
      { studentIdx: 2, tutorIdx: 5, rating: 4, comment: 'Very practical approach to economics.' },
    ];

    for (const rd of reviewsData) {
      await Review.create({ student: createdStudents[rd.studentIdx]._id, tutor: createdTutors[rd.tutorIdx].user._id, rating: rd.rating, comment: rd.comment });
    }

    // Update tutor ratings
    for (const ct of createdTutors) {
      const reviews = await Review.find({ tutor: ct.user._id });
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
        await TutorProfile.findByIdAndUpdate(ct.profile._id, { rating: Math.round(avgRating * 10) / 10, totalReviews: reviews.length });
      }
    }

    // Create a sample group
    const groupConversation = await Conversation.create({
      participants: [createdStudents[0]._id, createdStudents[1]._id, createdTutors[0].user._id],
      isGroup: true,
    });

    const group = await Group.create({
      name: 'Mathematics Study Group',
      description: 'A group for mathematics enthusiasts.',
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

    console.log(`✅ Auto-seeded: ${createdTutors.length} tutors, ${createdStudents.length} students, ${reviewsData.length} reviews, 1 group`);
  } catch (err) {
    console.error('⚠️  Auto-seed failed:', err.message);
  }
}

module.exports = connectDB;
