# Practical 7: Authentication and Middleware Pipeline (Task Manager REST API)

**Course Mapping:** ITUE301 / CO2 / PO3, PO5  
**Module:** Full-Stack Task Management Application  
**Technology Stack:** Node.js, Express, MongoDB, Mongoose, jsonwebtoken, bcryptjs, CORS, dotenv  

---

## 🎯 Practical Objectives & Features

1. **User Registration (`POST /api/auth/register`):**
   - Server-side input validation (Name required, valid Email format, Password >= 8 characters).
   - Duplicate email detection returning `409 Conflict`.
   - Secure password hashing using `bcryptjs` with salt factor 10.
   - Safe user serialization returning `201 Created` without exposing password hashes.

2. **JWT-based Authentication & Login (`POST /api/auth/login`):**
   - Credentials verification via `bcrypt.compare()`.
   - Generic `401 Unauthorized` responses on credential failures.
   - JWT token generation using `jsonwebtoken` signed with `JWT_SECRET` from `.env` and `1h` expiration.

3. **Authentication Middleware (`middleware/authMiddleware.js`):**
   - Intercepts requests and inspects `Authorization: Bearer <JWT_TOKEN>` header.
   - Verifies JWT validity and extracts decoded user ID into `req.user`.
   - Handles missing, expired, and malformed tokens with `401 Unauthorized` without server crashes.

4. **Current User Profile Endpoint (`GET /api/auth/me`):**
   - Protected endpoint returning authenticated user metadata (`id`, `name`, `email`).

5. **Protected Task CRUD & User-Specific Isolation:**
   - `GET /api/tasks` — Fetch tasks belonging exclusively to authenticated user.
   - `GET /api/tasks/:id` — Fetch single task with ownership verification.
   - `POST /api/tasks` — Create task with automatic `user: req.user.id` binding.
   - `PUT /api/tasks/:id` — Update task with strict owner validation.
   - `DELETE /api/tasks/:id` — Delete task with strict owner validation.

6. **Server-Side Input Validation Middleware (`middleware/validationMiddleware.js`):**
   - Validates titles, descriptions, priorities (`low`, `medium`, `high`), booleans, and MongoDB ObjectIDs.
   - Rejects malformed requests before database operations with structured `400 Bad Request` responses.

7. **Centralized Error Handling Middleware (`middleware/errorMiddleware.js`):**
   - Global 4-parameter error handler `(err, req, res, next)` catching Mongoose validation errors, duplicate key conflicts (`E11000`), CastErrors, and generic 500 exceptions without exposing stack traces.
   - Structured 404 handler for undefined endpoints.

---

## 🔐 Authentication & Middleware Architecture Flow

```text
Registration Flow:
Client Request (Name, Email, Password)
       ↓
validateRegister Middleware
       ↓
Check Duplicate Email (409 if exists)
       ↓
bcrypt.hash(password, 10)
       ↓
Mongoose User.create()
       ↓
Return Safe User Data (201 Created)

Login & Token Flow:
Client Request (Email, Password)
       ↓
validateLogin Middleware
       ↓
User.findOne({ email }).select('+password')
       ↓
bcrypt.compare(password, user.password)
       ↓
jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1h' })
       ↓
Return JWT Token & User Data (200 OK)

Protected Request Lifecycle:
Client Request (Authorization: Bearer <token>)
       ↓
authMiddleware (jwt.verify) ──[Invalid/Expired]──> 401 Unauthorized
       ↓ [Valid]
req.user = decoded
       ↓
validateTask Middleware ──[Invalid Fields]──> 400 Bad Request
       ↓ [Valid]
taskController (Query filtered by user: req.user.id)
       ↓
MongoDB (Mongoose)
       ↓
Return Response (200 / 201)
```

---

## 📡 API Route Specification

| Method | Endpoint | Auth Required | Status Codes | Description |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/auth/register` | No | `201`, `400`, `409` | Register a new user with hashed password |
| `POST` | `/api/auth/login` | No | `200`, `400`, `401` | Authenticate user & issue JWT token |
| `GET` | `/api/auth/me` | **Yes** (Bearer) | `200`, `401`, `404` | Get logged-in user profile |
| `GET` | `/api/tasks` | **Yes** (Bearer) | `200`, `401` | Retrieve user's private tasks |
| `GET` | `/api/tasks/:id` | **Yes** (Bearer) | `200`, `401`, `404` | Retrieve user task by ID |
| `POST` | `/api/tasks` | **Yes** (Bearer) | `201`, `400`, `401` | Create new task for user |
| `PUT` | `/api/tasks/:id` | **Yes** (Bearer) | `200`, `400`, `401`, `404` | Update user task |
| `DELETE` | `/api/tasks/:id` | **Yes** (Bearer) | `200`, `401`, `404` | Delete user task |
| `GET` | `/api/tasks/trigger-error` | No | `500` | Test centralized error handler |

---

## ⚙️ Environment Variables Configuration

Create a `.env` file in `task-manager-api/` (and root):

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.psdjtbb.mongodb.net/task_manager?retryWrites=true&w=majority
JWT_SECRET=practical7_task_manager_jwt_secure_key_2026_x89f
JWT_EXPIRES_IN=1h
PORT=5000
```

> **Note:** `.env` is ignored by Git. Refer to `.env.example` for the variable template.

---

## 🚀 Running Backend & Automated Tests

```bash
# Navigate to backend directory
cd task-manager-api

# Install dependencies
npm install

# Start development server
npm run dev

# Run automated test suite
npm test
```

Interactive API Tester Dashboard available in browser at: `http://localhost:5000/`.
