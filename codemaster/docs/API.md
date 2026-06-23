# CodeMaster API Documentation

Base URL: `http://localhost:5000/api`  
Production: `https://your-domain.com/api`

All protected routes require: `Authorization: Bearer <jwt_token>`

---

## Authentication

### POST /auth/signup
Register a new user.

**Body:**
```json
{
  "username": "string (3-30 chars, alphanumeric + underscore)",
  "email": "string (valid email)",
  "password": "string (min 8 chars)"
}
```

**Response 201:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "id": "...", "username": "...", "email": "...", "rating": 1500, "rank": "Newbie" }
}
```

**Errors:** 400 (validation), 409 (email/username taken)

---

### POST /auth/login
Authenticate and receive JWT.

**Body:** `{ "email": "...", "password": "..." }`

**Response 200:** Same as signup response.

**Errors:** 400 (validation), 401 (wrong credentials)

---

### GET /auth/me ✅
Get current authenticated user.

**Response 200:** `{ "success": true, "user": { ...fullUserObject } }`

---

### POST /auth/logout ✅
Confirm logout (client deletes token).

**Response 200:** `{ "success": true, "message": "Logged out successfully." }`

---

### PUT /auth/change-password ✅
Change current user's password.

**Body:** `{ "currentPassword": "...", "newPassword": "..." }`

**Response 200:** New token + user object.

---

## Problems

### GET /problems
List all problems with optional filters.

**Query params:**
| Param | Type | Example | Default |
|-------|------|---------|---------|
| page | number | 1 | 1 |
| limit | number | 50 | 50 |
| difficulty | string | Easy, Medium, Hard | — |
| tags | string | Array,DP | — |
| company | string | Google | — |
| search | string | two sum | — |
| sort | string | order, acceptance, difficulty, newest | order |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "title": "Two Sum",
      "difficulty": "Easy",
      "tags": ["Array", "Hash Table"],
      "companies": ["Amazon", "Google"],
      "acceptanceRate": 49.2,
      "solved": false
    }
  ],
  "pagination": { "total": 2500, "page": 1, "limit": 50, "pages": 50 }
}
```

---

### GET /problems/:id
Get single problem by ID (no test cases / solutions).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Two Sum",
    "difficulty": "Easy",
    "description": "...",
    "examples": [{ "input": "...", "output": "...", "explanation": "..." }],
    "constraints": ["..."],
    "hints": ["..."],
    "starterCode": { "python": "...", "javascript": "...", "java": "...", "cpp": "..." },
    "tags": [...],
    "companies": [...],
    "acceptanceRate": 49.2,
    "solved": true
  }
}
```

---

### POST /problems 🔐 Admin
Create a new problem.

**Body:** Full problem object (see Problem model).

---

### PUT /problems/:id 🔐 Admin
Update existing problem.

---

### DELETE /problems/:id 🔐 Admin
Soft-delete (sets `isActive: false`).

---

### GET /problems/meta/tags
Get all unique tags and companies.

**Response 200:**
```json
{ "success": true, "data": { "tags": ["Array", "DP", ...], "companies": ["Google", ...] } }
```

---

## Code Execution

### POST /execute ✅
Run code with custom input (no submission saved).

**Body:**
```json
{
  "code": "print('hello')",
  "language": "python",
  "stdin": "optional custom input"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "status": "Accepted",
    "statusId": 3,
    "stdout": "hello\n",
    "stderr": "",
    "compileOutput": "",
    "runtime": "0.05s",
    "memory": "8.3 MB"
  }
}
```

**Status IDs (Judge0):**
- 1: In Queue, 2: Processing, 3: Accepted, 4: Wrong Answer
- 5: TLE, 6: Compilation Error, 7-12: Various Runtime Errors

---

### GET /execute/languages
List supported languages.

**Response 200:**
```json
{
  "success": true,
  "data": [
    { "id": "python", "name": "Python 3", "judge0Id": 71, "version": "3.11.0" },
    { "id": "javascript", "name": "JavaScript", "judge0Id": 63, "version": "Node 18.x" },
    { "id": "java", "name": "Java", "judge0Id": 62, "version": "JDK 17" },
    { "id": "cpp", "name": "C++ (GCC)", "judge0Id": 54, "version": "GCC 12.2" }
  ]
}
```

---

## Submissions

### POST /submissions ✅
Submit solution against all test cases.

**Body:**
```json
{
  "problemId": "mongo_object_id",
  "code": "def twoSum...",
  "language": "python",
  "contestId": "optional"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "submission_id",
    "status": "Accepted",
    "passedTests": 75,
    "totalTests": 75,
    "testResults": [
      { "testCase": 1, "passed": true, "runtime": "0.05s" }
    ]
  }
}
```

---

### POST /submissions/run ✅
Run code without saving submission.

**Body:** `{ "code": "...", "language": "...", "stdin": "..." }`

---

### GET /submissions/:id ✅
Get a specific submission (own only, or admin).

---

## AI (Gemini)

### POST /ai/hint ✅
Generate a progressive hint.

**Body:**
```json
{
  "problemTitle": "Two Sum",
  "problemDescription": "Given an array...",
  "difficulty": "Easy",
  "userCode": "def twoSum...",
  "language": "python"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "hint": "## 💡 Hint\n\nThink about what data structure...",
    "type": "hint"
  }
}
```

---

### POST /ai/explain ✅
Explain a solution with step-by-step walkthrough.

**Body:** `{ "problemTitle": "...", "difficulty": "...", "solutionCode": "...", "language": "..." }`

---

### POST /ai/complexity ✅
Analyze time and space complexity.

**Body:** `{ "code": "...", "language": "...", "problemTitle": "..." }`

---

### POST /ai/approach ✅
Suggest multiple algorithmic approaches.

**Body:** `{ "problemTitle": "...", "problemDescription": "...", "difficulty": "..." }`

---

## Users

### GET /users/:username
Get public profile (no auth required).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "username": "coder",
    "rating": 1842,
    "rank": "Expert",
    "streak": 47,
    "easySolved": 234,
    "mediumSolved": 156,
    "hardSolved": 48,
    "solvedProblems": [...],
    "recentSubmissions": [...]
  }
}
```

---

### PUT /users/profile ✅
Update own profile (bio, country, website, github, avatar).

---

### GET /users/:username/heatmap
Get activity heatmap data (date → submission count).

**Response 200:** `{ "success": true, "data": { "2024-01-15": 3, "2024-01-16": 1, ... } }`

---

### GET /users/:username/submissions ✅
Get submission history (own or admin only).

**Query:** `page`, `limit`, `status`, `language`

---

## Leaderboard

### GET /leaderboard/global
Global ranking by rating. Paginated.

**Query:** `page`, `limit`

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "username": "tourist",
      "rating": 3521,
      "rank": "Guardian",
      "streak": 365,
      "totalSolved": 1200,
      "country": "BY"
    }
  ],
  "total": 500000
}
```

---

### GET /leaderboard/weekly
Ranking by accepted submissions in the last 7 days.

---

### GET /leaderboard/contest/:contestId
Contest-specific ranking with scores and penalties.

---

## Contests

### GET /contests
List contests with optional `status` and `type` filters.

---

### GET /contests/:id
Get contest details including problems (no solutions).

---

### POST /contests/:id/register ✅
Register for a contest.

---

### GET /contests/:id/scoreboard
Live contest leaderboard with scores, penalties, per-problem status.

---

### POST /contests 🔐 Admin
Create new contest.

**Body:**
```json
{
  "title": "Weekly Contest 374",
  "type": "Weekly",
  "startTime": "2024-01-20T08:00:00Z",
  "endTime": "2024-01-20T09:30:00Z",
  "duration": 90,
  "problems": [
    { "problem": "mongo_id", "order": "A", "points": 3 },
    { "problem": "mongo_id", "order": "B", "points": 5 }
  ]
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [{ "field": "email", "msg": "Invalid email" }]
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthenticated (no/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Resource not found |
| 408 | Request timeout (Judge0) |
| 409 | Conflict (duplicate email/username) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
| 503 | External service unavailable |
