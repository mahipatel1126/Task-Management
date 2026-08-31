# Practical 4: Building a RESTful API with Node.js and Express (Student Portfolio)

**Course Mapping:** ITUE301 / CO2 / PO3, PO5  
**Module:** Student Portfolio Integration  

---

## 🎯 Practical Objective
To design and implement a RESTful backend server with complete CRUD endpoints using Express middleware pipeline, incorporating custom request logging, header validation, route parameter validation, structured 404 handling, and centralized error handling.

---

## 🛠 Features & Middleware Implemented

1. **Global Body Parser:** `express.json()` to parse incoming JSON payloads into `req.body`.
2. **Global Request Logger:** Custom middleware logging method, URL, and ISO timestamp for every request.
3. **Content-Type Validation (Supplementary Task 1):** Rejects `POST`/`PUT` requests without `Content-Type: application/json` header with `400 Bad Request`.
4. **Route-Specific Task ID Validation (Supplementary Task 2):** Validates that `:id` parameter is a positive integer before proceeding to route handlers.
5. **Full RESTful CRUD Endpoints:**
   - `GET /tasks` - Retrieve all tasks (Status: 200 OK).
   - `GET /tasks/:id` - Retrieve task by ID (Status: 200 OK / 404 Not Found).
   - `POST /tasks` - Create new task (Status: 201 Created).
   - `PUT /tasks/:id` - Update existing task (Status: 200 OK / 404 Not Found).
   - `DELETE /tasks/:id` - Delete task by ID (Status: 200 OK / 404 Not Found).
6. **Structured 404 Handler (Supplementary Task 3):** Catches undefined routes and returns `{ error: "Route Not Found" }` with `404 Not Found`.
7. **Global Error Handler:** Centralized 4-parameter middleware `(err, req, res, next)` returning structured `{ error: "Internal Server Error" }` with status `500`.

---

## 🚀 Running the Server
```bash
cd student-portfolio/task-manager-api
npm install
npm start
```

Runs on `http://localhost:5000`.
