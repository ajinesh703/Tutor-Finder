# 🎓 TutorFinder - Offline Tutor Finder Platform

A full-stack MERN application connecting students with nearby offline tutors. Features real-time chat, map-based tutor search, group management, reviews & ratings, and AI-powered tutor recommendations.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS 3, Redux Toolkit, React Router v6 |
| **Backend** | Node.js, Express.js, REST API |
| **Database** | MongoDB + Mongoose ODM |
| **Real-Time** | Socket.io |
| **Auth** | JWT + bcrypt |
| **Maps** | Leaflet + OpenStreetMap |
| **Uploads** | Multer + Cloudinary (with local fallback) |
| **Validation** | Zod |

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure signup/login with role-based access (Student/Tutor)
- 🗺️ **Interactive Map** — Find tutors on an OpenStreetMap-powered map with custom markers
- 📍 **Location-Based Search** — Geospatial queries with radius filtering using MongoDB 2dsphere index
- 💬 **Real-Time Chat** — WhatsApp-style messaging with Socket.io (text, images, files)
- 👥 **Groups** — Create/join study groups with group chat
- ⭐ **Reviews & Ratings** — Rate tutors with aggregated average ratings
- 🤖 **AI Recommendations** — Smart tutor matching based on distance, rating, price, and subject match
- 🔔 **Real-Time Notifications** — Live notifications for messages, reviews, and group activity
- ⌨️ **Typing Indicators** — See when someone is typing in chat
- 🟢 **Online/Offline Status** — Real-time user presence tracking
- 📱 **Responsive Design** — Mobile-first dark theme with glassmorphism effects

---

## 📦 Setup Instructions

### Prerequisites

- **Node.js** v18+ installed
- **MongoDB** running locally or MongoDB Atlas account
- (Optional) **Cloudinary** account for file uploads

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment Variables

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tutor-finder
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=     # Optional
CLOUDINARY_API_KEY=        # Optional
CLOUDINARY_API_SECRET=     # Optional
CLIENT_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed Database (Sample Data)

```bash
cd backend
npm run seed
```

This creates 6 tutors, 3 students, reviews, and a sample group near New Delhi.

### 4. Run the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:5000**

### 5. Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Student | amit.kumar@example.com | password123 |
| Student | sneha.gupta@example.com | password123 |
| Tutor | priya.sharma@example.com | password123 |
| Tutor | vikram.singh@example.com | password123 |

---

## 📡 API Documentation

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/profile` | Update profile + avatar | Yes |

### Tutors
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tutors` | List all tutors | No |
| GET | `/api/tutors/nearby?lat=&lng=&radius=&sort=` | Find nearby tutors | No |
| GET | `/api/tutors/:id` | Get tutor details | No |
| POST | `/api/tutors/profile` | Create/update tutor profile | Yes (tutor) |
| GET | `/api/tutors/recommended/list` | Get AI recommendations | Yes (student) |

### Chat
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/chat/conversations` | List conversations | Yes |
| POST | `/api/chat/conversations` | Create/get conversation | Yes |
| GET | `/api/chat/messages/:conversationId` | Get messages (paginated) | Yes |
| POST | `/api/chat/messages` | Send message (with file) | Yes |

### Groups
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/groups` | Create group | Yes |
| GET | `/api/groups` | List user's groups | Yes |
| GET | `/api/groups/discover` | Discover groups | Yes |
| GET | `/api/groups/:id` | Get group details | Yes |
| POST | `/api/groups/:id/join` | Join group | Yes |
| POST | `/api/groups/:id/leave` | Leave group | Yes |
| PUT | `/api/groups/:id` | Update group | Yes (admin) |
| DELETE | `/api/groups/:id` | Delete group | Yes (admin) |

### Reviews
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/reviews` | Create review | Yes (student) |
| GET | `/api/reviews/tutor/:tutorId` | Get tutor reviews | No |

### Notifications
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/notifications` | Get notifications | Yes |
| PUT | `/api/notifications/:id/read` | Mark as read | Yes |
| PUT | `/api/notifications/read-all` | Mark all read | Yes |

### Socket.io Events

| Direction | Event | Description |
|-----------|-------|-------------|
| Client→Server | `join` | User comes online |
| Client→Server | `join_conversation` | Join chat room |
| Client→Server | `send_message` | Send a message |
| Client→Server | `typing` / `stop_typing` | Typing indicators |
| Server→Client | `new_message` | Receive message |
| Server→Client | `user_online` / `user_offline` | Presence updates |
| Server→Client | `notification` | Real-time notification |

---

## 🏗️ Project Structure

```
├── backend/
│   ├── config/          # DB, Cloudinary, Socket.io setup
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, upload, validation, rate limiting
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   ├── services/        # Business logic (location, recommendations)
│   ├── validators/      # Zod schemas
│   ├── seed/            # Sample data seeder
│   ├── utils/           # Helper functions
│   └── server.js        # Entry point
│
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Page components
│       ├── hooks/       # Custom React hooks
│       ├── store/       # Redux Toolkit store & slices
│       ├── services/    # API service functions
│       ├── utils/       # Constants & helpers
│       ├── App.jsx      # Main app with routing
│       └── main.jsx     # Entry point
│
└── README.md
```

---

## 🔐 Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT-based authentication with middleware protection
- Input validation with Zod schemas
- Rate limiting (100 req/15min general, 20 req/15min auth)
- File upload validation (type + size limits)
- CORS configuration
- MongoDB injection prevention via Mongoose

---

## 📄 License

MIT License © 2026
