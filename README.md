# Student Portfolio Application (Full-Stack)

A modern, responsive, multi-page portfolio application built using **React 19**, **React Router**, **Vite**, **Node.js**, **Express**, and **MongoDB / Mongoose**.

---

## 📚 Practicals Directory

### 🚀 Practical 1 & 2: Routing, Layout, and State Management
- Integrated React Router (with navbar, homepage, about page, project page, contact, and 404 page).
- Configured light/dark theme toggle, persisted in local storage.
- Custom state management features for interactive components.

### 🌐 Practical 3: API Integration and Data Rendering
- **Objective:** Consume a public REST API using React (`https://api.github.com/users/mahipatel1126/repos`).
- Dynamic asynchronous `fetch()` flow with `try-catch-finally`.
- Custom loading spinner `<Spinner />`, error boundary with retry mechanism `<ErrorMessage />`, instant search filter `<SearchBar />`, and responsive repository cards `<RepoCard />`.

### ⚡ Practical 4, 5 & 6: Full-Stack Task Management Application
- Full-Stack Task Management architecture using React frontend and Node.js + Express backend.
- Task CRUD operations, request logging, custom header checks, and route parameter validation.

### 🔒 Practical 7: Authentication and Middleware Pipeline
- **JWT-Based Authentication:** Secure token-based session management using `jsonwebtoken`.
- **Password Hashing:** Passwords hashed with salt factor 10 using `bcryptjs`; plaintext passwords are never stored or exposed.
- **Authentication Middleware (`middleware/authMiddleware.js`):** Intercepts requests, validates `Authorization: Bearer <token>`, and injects `req.user`.
- **User Isolation & Protected Task Routes:** All task endpoints (`GET`, `POST`, `PUT`, `DELETE` on `/api/tasks`) are protected. Users can only create, view, modify, and delete their own tasks.
- **Server-Side Validation Middleware (`middleware/validationMiddleware.js`):** Validates all client inputs (email format, password min length, task title, priorities) returning structured `400 Bad Request` before database queries.
- **Centralized Error Handling (`middleware/errorMiddleware.js`):** Handles Mongoose validation errors, duplicate email conflicts (`409 Conflict`), invalid IDs, and generic errors without exposing internal stack traces.
- **User Profile Endpoint (`GET /api/auth/me`):** Returns authenticated user profile information.
- **Frontend Auth Integration:** Clean Login & Registration forms with instant validation feedback, session management in localStorage, dynamic user header, logout button, and automatic 401 handling.

---

## 🔐 Authentication Flow Architecture

```text
Register
  ↓
bcrypt hash (salt 10)
  ↓
MongoDB (User document)

Login
  ↓
bcrypt.compare()
  ↓
JWT generation (signed with JWT_SECRET, 1h expiration)
  ↓
Frontend (Stored in localStorage)

Protected API Request
  ↓
Authorization: Bearer <token>
  ↓
authMiddleware (jwt.verify)
  ↓
req.user = decoded
  ↓
Input Validation Middleware
  ↓
Controller (queries filtered by { user: req.user.id })
  ↓
MongoDB (Mongoose)
```

---

## 🛠 Backend Setup & Environment Variables

### Backend Configuration (`task-manager-api/.env`)
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.psdjtbb.mongodb.net/task_manager?retryWrites=true&w=majority
JWT_SECRET=practical7_task_manager_jwt_secure_key_2026_x89f
JWT_EXPIRES_IN=1h
PORT=5000
```

### Running Backend Server
```bash
cd task-manager-api
npm install
npm run dev
```

### Running Automated Test Suite
```bash
npm test
```

---

## 💻 Frontend Setup

```bash
# Install dependencies
npm install

# Run frontend development server
npm run dev

# Build production bundle
npm run build
```

---

## 📡 API Endpoints Summary

| Method | Endpoint | Authentication | Purpose |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Register new user |
| `POST` | `/api/auth/login` | Public | Login & receive JWT |
| `GET` | `/api/auth/me` | **Bearer Token** | Get current authenticated user profile |
| `GET` | `/api/tasks` | **Bearer Token** | Retrieve tasks for authenticated user |
| `GET` | `/api/tasks/:id` | **Bearer Token** | Retrieve single user task by ID |
| `POST` | `/api/tasks` | **Bearer Token** | Create a new task bound to user |
| `PUT` | `/api/tasks/:id` | **Bearer Token** | Update an existing user task |
| `DELETE` | `/api/tasks/:id` | **Bearer Token** | Delete a user task |
| `GET` | `/api/tasks/trigger-error` | Public | Demonstrate 500 error handler |
