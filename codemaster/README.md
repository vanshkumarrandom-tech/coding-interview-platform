# 🚀 CodeMaster — Master Coding Interviews

<div align="center">

![CodeMaster Banner](https://img.shields.io/badge/CodeMaster-Full%20Stack-2563EB?style=for-the-badge&logo=code&logoColor=white)

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=flat&logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=flat&logo=mongodb)](https://mongodb.com)
[![Socket.io](https://img.shields.io/badge/Socket.io-4-010101?style=flat&logo=socket.io)](https://socket.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**A production-grade LeetCode-style competitive programming platform** with AI hints (Gemini), real-time contests (Socket.io), cloud code execution (Judge0), and deep analytics.

[Live Demo](#) · [API Docs](#api-documentation) · [Architecture](#architecture)

</div>

---

## ✨ Features

### 🎯 Core Platform
| Feature | Technology | Description |
|---|---|---|
| Monaco Code Editor | `@monaco-editor/react` | VS Code-grade editor with syntax highlighting |
| Code Execution | Judge0 API | Run & compile C++, Java, Python, JavaScript |
| AI Hints | Gemini API | Smart hints, complexity analysis, solution explanations |
| Live Contests | Socket.io | Real-time leaderboard & timer updates |
| Global Leaderboard | MongoDB Aggregation | Rating system, weekly & contest rankings |
| User Profile | React + Recharts | Heatmap, streak tracking, solved breakdown |

### 🛡️ Security & Auth
- **JWT Authentication** — signup, login, logout, protected routes
- **bcrypt** password hashing (12 rounds)
- **Helmet.js** HTTP security headers
- **Rate limiting** — global (100/15min), auth (10/15min), execution (15/min), AI (10/min)
- **Input validation** via `express-validator`

### 📊 Problem Management
- 2,500+ problems with difficulty, tags, companies
- Full-text search (`$text` index)
- Filter by difficulty, topic, company
- Acceptance rate tracking

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                        │
│  Landing │ Problems │ Editor │ Leaderboard │ Profile │ Contest│
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS / WSS
┌──────────────────────▼──────────────────────────────────────┐
│               API GATEWAY (Express.js)                       │
│  /auth  /problems  /submissions  /execute  /ai  /contests   │
│         Rate Limiting │ JWT Middleware │ Helmet              │
└────────┬─────────────┬──────────────┬────────────────────────┘
         │             │              │
    ┌────▼───┐   ┌─────▼────┐  ┌─────▼──────┐
    │MongoDB │   │ Judge0   │  │ Gemini API │
    │(Data)  │   │(Execute) │  │(AI Hints)  │
    └────────┘   └──────────┘  └────────────┘
         │
    ┌────▼─────────┐
    │ Socket.io    │
    │ (Live Contest│
    │  Updates)    │
    └──────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
```
Node.js >= 18.x
MongoDB >= 6.x (local or Atlas)
npm >= 9.x
```

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/codemaster.git
cd codemaster
npm run install:all
```

### 2. Configure Environment
```bash
cd backend
cp .env.example .env
# Edit .env with your keys (MongoDB URI, JWT secret, Judge0 API key, Gemini API key)
```

### 3. Seed Database
```bash
npm run seed
# Creates admin@codemaster.dev / Admin@123456
# Creates demo@codemaster.dev / Demo@123456
```

### 4. Run Development
```bash
# From root — starts both frontend (3000) and backend (5000)
npm run dev

# Or separately:
npm run dev:frontend   # http://localhost:3000
npm run dev:backend    # http://localhost:5000
```

### 5. Production Build
```bash
npm run build          # Build React app
npm start              # Start Express server (serves static build too)
```

---

## 🔑 API Keys Setup

### Judge0 (Code Execution)
1. Go to [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Subscribe to the **Basic** (free) plan
3. Copy your `X-RapidAPI-Key` → paste in `.env` as `JUDGE0_API_KEY`

### Gemini AI (AI Features)
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Paste in `.env` as `GEMINI_API_KEY`

### MongoDB Atlas (Production)
1. Create a free cluster at [MongoDB Atlas](https://cloud.mongodb.com)
2. Get your connection string → `MONGO_URI`

---

## 📁 Project Structure

```
codemaster/
├── frontend/                    # React Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx              # Router + Auth + Theme contexts
│   │   ├── index.js
│   │   ├── components/
│   │   │   └── Navbar/          # Global navigation
│   │   ├── pages/
│   │   │   ├── Landing.jsx      # Hero, features, companies
│   │   │   ├── Problems.jsx     # Problem list with filters
│   │   │   ├── EditorPage.jsx   # Monaco editor + AI + output
│   │   │   ├── Leaderboard.jsx  # Global/weekly/contest ranks
│   │   │   ├── Profile.jsx      # User stats, heatmap, history
│   │   │   ├── Contest.jsx      # Live contests + scoreboard
│   │   │   ├── Login.jsx        # Authentication
│   │   │   └── Signup.jsx       # Registration + password strength
│   │   └── styles/
│   │       └── global.css       # Design system & tokens
│   └── package.json
│
├── backend/                     # Node.js / Express API
│   ├── server.js                # Entry point + Socket.io
│   ├── config/
│   │   └── socket.js            # Real-time contest events
│   ├── middleware/
│   │   └── auth.js              # JWT protect/admin/optional
│   ├── models/
│   │   ├── User.js              # User schema + streak/rank logic
│   │   ├── Problem.js           # Problem schema + test cases
│   │   ├── Submission.js        # Submission + Judge0 results
│   │   └── Contest.js           # Contest + participants + scoring
│   ├── routes/
│   │   ├── auth.js              # POST /signup /login /logout /me
│   │   ├── problems.js          # GET/POST/PUT/DELETE problems
│   │   ├── submissions.js       # POST /run, POST / (submit)
│   │   ├── users.js             # GET profile, PUT update
│   │   ├── leaderboard.js       # GET global/weekly/contest
│   │   ├── contests.js          # GET/POST contests, register
│   │   ├── execute.js           # POST /execute (Judge0)
│   │   └── ai.js                # POST hint/explain/complexity
│   ├── scripts/
│   │   └── seed.js              # Database seeder
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── API.md                   # Full API documentation
│   └── ARCHITECTURE.md          # System design details
│
├── package.json                 # Root monorepo scripts
└── README.md
```

---

## 📡 API Documentation

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, receive JWT |
| GET  | `/api/auth/me` | ✅ | Get current user |
| POST | `/api/auth/logout` | ✅ | Logout |
| PUT  | `/api/auth/change-password` | ✅ | Change password |

### Problems
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/problems` | Optional | List problems (filter, search, paginate) |
| GET | `/api/problems/:id` | Optional | Get single problem |
| POST | `/api/problems` | Admin | Create problem |
| PUT | `/api/problems/:id` | Admin | Update problem |
| GET | `/api/problems/meta/tags` | ❌ | All tags & companies |

### Code Execution
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/execute` | ✅ | Run code with custom input |
| GET  | `/api/execute/languages` | ❌ | Supported languages |
| POST | `/api/submissions` | ✅ | Submit solution against all test cases |
| POST | `/api/submissions/run` | ✅ | Run code (no save) |

### AI (Gemini)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/ai/hint` | ✅ | Generate progressive hint |
| POST | `/api/ai/explain` | ✅ | Explain a solution |
| POST | `/api/ai/complexity` | ✅ | Analyze time/space complexity |
| POST | `/api/ai/approach` | ✅ | Suggest different approaches |

### Leaderboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/leaderboard/global` | ❌ | Global ranking by rating |
| GET | `/api/leaderboard/weekly` | ❌ | Weekly ranking by solved count |
| GET | `/api/leaderboard/contest/:id` | ❌ | Contest-specific ranking |

### Request/Response Example

**POST /api/auth/login**
```json
// Request
{ "email": "user@example.com", "password": "Password123" }

// Response 200
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "coder",
    "email": "user@example.com",
    "rating": 1500,
    "rank": "Specialist"
  }
}
```

---

## 🌐 Socket.io Events

| Event (Client → Server) | Payload | Description |
|---|---|---|
| `join_contest` | `{ contestId, userId }` | Join contest room |
| `leave_contest` | `{ contestId }` | Leave contest room |
| `submission_result` | `{ contestId, problemId, status, score }` | Broadcast solve |

| Event (Server → Client) | Payload | Description |
|---|---|---|
| `participant_joined` | `{ userId, count }` | New participant |
| `scoreboard_update` | `{ userId, problemId, status }` | Live score change |
| `leaderboard_update` | `{ ...rankData }` | Rank change broadcast |
| `timer_sync` | `{ endTime, serverTime }` | Clock synchronization |

---

## 🛠️ Tech Stack

### Frontend
- **React 18** — UI framework with hooks
- **React Router v6** — client-side routing
- **Monaco Editor** — VS Code editor in browser
- **Socket.io Client** — real-time updates
- **Recharts** — charts and data viz
- **react-hot-toast** — notification system
- **Framer Motion** — animations
- **Google Fonts** — Inter, Space Grotesk, JetBrains Mono

### Backend
- **Node.js 18** + **Express 4** — REST API
- **MongoDB** + **Mongoose** — database & ODM
- **Socket.io 4** — WebSocket server
- **JWT** — stateless authentication
- **bcryptjs** — password hashing
- **Helmet** — security headers
- **express-rate-limit** — DDoS protection
- **express-validator** — input validation
- **Morgan** — HTTP logging

### External APIs
- **Judge0** (via RapidAPI) — sandboxed code execution
- **Google Gemini Pro** — AI hints & explanations

---

## 📸 Screenshots

> Place screenshots in `docs/screenshots/` after running the app.

| Page | Description |
|------|-------------|
| `landing.png` | Hero + features + stats |
| `problems.png` | Problem list with filters |
| `editor.png` | Monaco editor + AI panel |
| `leaderboard.png` | Global rankings + podium |
| `profile.png` | User profile + heatmap |
| `contest.png` | Live contest + timer |

---

## 🔐 Security Notes

- All passwords hashed with bcrypt (12 rounds)
- JWT expires in 7 days
- Rate limiting on all sensitive endpoints
- Input validation on all POST/PUT endpoints
- CORS configured for specific client origin
- Helmet sets 15+ security headers
- Code execution sandboxed via Judge0 (no server-side eval)

---

## 📄 License

MIT © 2024 CodeMaster. Built for developers, by developers.

---

<div align="center">
  <strong>⭐ Star this repo if it helped you!</strong>
</div>
