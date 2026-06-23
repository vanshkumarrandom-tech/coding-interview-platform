# CodeMaster — Architecture & System Design

## Overview

CodeMaster is a monorepo with a React SPA frontend and a Node.js REST API backend, connected to MongoDB and multiple third-party services.

---

## System Architecture Diagram

```
                        ┌──────────────────────────────────┐
                        │           USERS (Browser)         │
                        └────────────────┬─────────────────┘
                                         │ HTTPS + WSS
                        ┌────────────────▼─────────────────┐
                        │    REACT SPA (port 3000)         │
                        │                                   │
                        │  ┌─────────┐  ┌──────────────┐  │
                        │  │ Router  │  │ Auth Context │  │
                        │  └─────────┘  └──────────────┘  │
                        │                                   │
                        │  Pages:                           │
                        │  Landing │ Problems │ Editor      │
                        │  Leaderboard │ Profile │ Contest  │
                        │  Login │ Signup                   │
                        └────────────────┬─────────────────┘
                                         │ Axios HTTP
                                         │ Socket.io WS
                        ┌────────────────▼─────────────────┐
                        │    EXPRESS API (port 5000)        │
                        │                                   │
                        │  Middleware Stack:                 │
                        │  Helmet → CORS → Morgan           │
                        │  RateLimit → JSON → Routes        │
                        │                                   │
                        │  Routes:                          │
                        │  /auth /problems /submissions     │
                        │  /users /leaderboard /contests    │
                        │  /execute /ai                     │
                        └──┬─────────┬────────────┬────────┘
                           │         │            │
              ┌────────────▼─┐  ┌────▼────┐  ┌──▼──────────┐
              │  MongoDB     │  │ Judge0  │  │ Gemini API  │
              │  (Mongoose)  │  │ (Code   │  │ (AI Hints)  │
              │              │  │  Run)   │  │             │
              │  Collections:│  └─────────┘  └─────────────┘
              │  users       │
              │  problems    │       ┌─────────────────────┐
              │  submissions │       │   Socket.io Server  │
              │  contests    │       │                     │
              └──────────────┘       │  Events:            │
                                     │  join_contest       │
                                     │  scoreboard_update  │
                                     │  leaderboard_update │
                                     │  timer_sync         │
                                     └─────────────────────┘
```

---

## Data Flow: Code Submission

```
User clicks "Submit"
       │
       ▼
React EditorPage
  POST /api/submissions
  { problemId, code, language }
       │
       ▼
Express submissions.js
  1. Validate request
  2. Create Submission(status=Pending)
  3. Fetch problem test cases
       │
       ▼
  For each test case:
    POST judge0/submissions → token
    Poll judge0/submissions/:token
    Compare stdout vs expectedOutput
       │
       ▼
  Update Submission:
    status = Accepted | Wrong Answer | ...
    testResults = [{ passed, actual, expected }]
       │
  If Accepted:
    User.solvedProblems.push(problemId)
    User.easySolved++ (or medium/hard)
    User.updateStreak()
    Problem.acceptedSubmissions++
    Problem.recalcAcceptance()
       │
       ▼
  Return JSON response to React
       │
       ▼
React renders result in Output panel
  ✅ Accepted / ❌ Wrong Answer
```

---

## Data Flow: AI Hint (Gemini)

```
User clicks "💡 Get Hint"
       │
       ▼
React → POST /api/ai/hint
  { problemTitle, description, difficulty, userCode, language }
       │
       ▼
Express ai.js
  1. Rate limit check (10/min)
  2. Build prompt with problem context
  3. POST to Gemini Pro API
  4. Return hint text
       │
       ▼
React renders Markdown in AI panel
```

---

## Data Flow: Live Contest (Socket.io)

```
User joins contest page
       │
       ▼
socket.emit('join_contest', { contestId, userId })
       │
       ▼
Server: socket.join(`contest_${contestId}`)
        io.to(room).emit('participant_joined', { count })
       │
User submits code during contest
       │
       ▼
POST /api/submissions (with contestId)
  → Judged by Judge0
  → Score updated in Contest.participants
       │
       ▼
socket.emit('submission_result', { contestId, status, score })
       │
       ▼
io.to(room).emit('scoreboard_update', { userId, score })
  → All users in room see live leaderboard update
```

---

## Database Schema Summary

### User
```
username (unique), email (unique), password (hashed)
rating, contestRating, rank, streak, maxStreak
solvedProblems[], easySolved, mediumSolved, hardSolved
activityMap (date→count heatmap)
submissions[]
```

### Problem
```
title (unique), slug, difficulty, description
examples[], constraints[], hints[]
starterCode { python, javascript, java, cpp }
testCases[] (some hidden)
tags[], companies[]
totalSubmissions, acceptedSubmissions, acceptanceRate
timeLimit, memoryLimit
```

### Submission
```
user → User, problem → Problem, contest → Contest
language, code, status
runtime, memory, stdout, stderr
testResults[] { testCase, passed, input, expected, actual }
totalTests, passedTests
```

### Contest
```
title, type (Weekly/Biweekly), status (Upcoming/Live/Ended)
startTime, endTime, duration
problems[] { problem, order (A-F), points }
participants[] { user, totalScore, penalty, problemScores[], ratingChange }
```

---

## Security Architecture

```
Internet → Rate Limiter (100/15min global)
         → Helmet (CSP, HSTS, XSS Protection)
         → CORS (only CLIENT_URL origin)
         → Morgan (logging)
         → Routes
              → Auth Middleware (JWT verify)
              → express-validator (input sanitize)
              → Controller logic
              → MongoDB (Mongoose validation)
```

### Auth Flow
```
Signup: bcrypt.hash(password, 12) → store
Login:  bcrypt.compare(input, hash) → jwt.sign(userId, secret, 7d) → client
Request: Authorization: Bearer <token> → jwt.verify → attach req.user
```

---

## Deployment Recommendations

### Frontend (Vercel / Netlify)
```bash
cd frontend && npm run build
# Deploy /build folder
# Set REACT_APP_API_URL=https://your-api.com
```

### Backend (Railway / Render / DigitalOcean)
```bash
# Set all .env variables in dashboard
npm start
# PORT is auto-assigned
```

### MongoDB
- Use MongoDB Atlas (M0 free tier for dev, M10+ for prod)
- Enable network access for your server IP
- Create dedicated DB user

### Scaling
- Add Redis for rate limit storage (shared across instances)
- Use PM2 cluster mode for multi-core
- CDN for static assets
- Horizontal scaling: Socket.io with Redis adapter
