/**
 * Practical 7: Authentication and Middleware Pipeline
 * Full-Stack Task Management API
 * 
 * Features:
 * 1. Express server initialization, dotenv environment configuration, and MongoDB/Mongoose connection.
 * 2. Request Logging Middleware (Method, URL, Timestamp).
 * 3. User Authentication Pipeline:
 *    - Password hashing using bcryptjs
 *    - JWT-based authentication & token generation
 *    - Reusable authMiddleware reading Authorization: Bearer <token>
 *    - Protected /api/auth/me endpoint
 * 4. Server-Side Input Validation Middleware for Auth & Task routes.
 * 5. User-Specific Task Security (Users can only access/modify their own tasks).
 * 6. Centralized Global Error Handler Middleware & Structured 404 Handler.
 * 7. Interactive API Tester Dashboard with Auth & Task Testing UI on GET /.
 */

const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from local .env and root .env fallback
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// ==========================================
// 1. Global Middleware Pipeline
// ==========================================

// Enable CORS with Authorization header support
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Parse incoming JSON requests
app.use(express.json());

// Request Logging Middleware (Global)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[LOG] ${req.method} ${req.url} - ${timestamp}`);
  next();
});

// ==========================================
// 2. Interactive Browser API Tester UI
// ==========================================
app.get('/', (req, res) => {
  if (req.headers.accept && req.headers.accept.includes('text/html')) {
    return res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Practical 7 - Task Manager API with JWT Authentication</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #8b5cf6;
      --primary-hover: #7c3aed;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --font-code: 'Fira Code', monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', sans-serif;
      padding: 30px 20px;
      line-height: 1.6;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
    }
    .badge {
      background: rgba(16, 185, 129, 0.15);
      color: var(--success);
      border: 1px solid var(--success);
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .badge-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--success); }
    h1 { font-size: 1.8rem; font-weight: 700; color: #fff; }
    .subtitle { color: var(--text-muted); font-size: 0.95rem; margin-top: 4px; }
    
    .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 24px; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
    
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .card-title {
      font-size: 1.05rem;
      font-weight: 600;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .btn-group { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    button, .btn {
      background: #334155;
      color: #fff;
      border: 1px solid #475569;
      padding: 8px 14px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
    }
    button:hover, .btn:hover { background: var(--primary); border-color: var(--primary); }
    
    .btn-auth { border-color: #8b5cf6; color: #c4b5fd; }
    .btn-get { border-color: #3b82f6; color: #60a5fa; }
    .btn-post { border-color: #10b981; color: #34d399; }
    .btn-put { border-color: #f59e0b; color: #fbbf24; }
    .btn-delete { border-color: #ef4444; color: #f87171; }
    
    .input-field {
      width: 100%;
      background: #0f172a;
      border: 1px solid var(--border);
      color: #fff;
      padding: 8px 12px;
      border-radius: 6px;
      margin-bottom: 8px;
      font-family: inherit;
      font-size: 0.85rem;
    }
    .input-field:focus { outline: none; border-color: var(--primary); }
    
    pre {
      background: #090d16;
      border: 1px solid var(--border);
      padding: 14px;
      border-radius: 8px;
      font-family: var(--font-code);
      font-size: 0.82rem;
      color: #e2e8f0;
      overflow-x: auto;
      max-height: 460px;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.8rem;
      margin-bottom: 10px;
    }
    .status-200, .status-201 { background: rgba(16,185,129,0.2); color: #34d399; }
    .status-400, .status-401, .status-404, .status-409 { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .status-500 { background: rgba(239,68,68,0.2); color: #f87171; }
    
    .token-box {
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.3);
      padding: 10px;
      border-radius: 8px;
      font-size: 0.8rem;
      margin-bottom: 12px;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>🔒 Practical 7: Task Manager API</h1>
        <div class="subtitle">Authentication & Middleware Pipeline with JWT, bcryptjs & Protected Task CRUD</div>
      </div>
      <div class="badge">
        <span class="badge-dot"></span> Server Active (Port ${PORT})
      </div>
    </header>

    <div class="grid">
      <!-- Left Column: Interactive Endpoint Tester -->
      <div>
        <!-- Authentication Section -->
        <div class="card">
          <div class="card-title">🔑 1. Authentication Pipeline</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <input type="text" id="authName" class="input-field" placeholder="Full Name" value="Mahi Patel" />
            <input type="email" id="authEmail" class="input-field" placeholder="Email" value="mahi@example.com" />
          </div>
          <input type="password" id="authPass" class="input-field" placeholder="Password (min 8 chars)" value="Password123" />
          
          <div class="btn-group" style="margin-top: 6px;">
            <button class="btn-auth" onclick="handleRegister()">POST /api/auth/register</button>
            <button class="btn-auth" onclick="handleLogin()">POST /api/auth/login</button>
            <button class="btn-get" onclick="sendAuthReq('GET', '/api/auth/me')">GET /api/auth/me</button>
            <button onclick="clearToken()">Clear Token</button>
          </div>

          <div id="tokenDisplay" class="token-box">
            <strong>Active JWT:</strong> <span id="tokenText" style="color:var(--text-muted)">No token stored. Please log in or register.</span>
          </div>
        </div>

        <!-- Protected Tasks Section -->
        <div class="card">
          <div class="card-title">📋 2. Protected Task CRUD (Requires JWT)</div>
          
          <div class="btn-group">
            <button class="btn-get" onclick="sendAuthReq('GET', '/api/tasks')">GET /api/tasks (With Token)</button>
            <button class="btn-get" onclick="sendReq('GET', '/api/tasks')">GET /api/tasks (No Token - 401 Test)</button>
          </div>

          <div style="margin-top: 12px; margin-bottom: 12px; border-top: 1px solid var(--border); padding-top: 12px;">
            <div style="font-size: 0.85rem; font-weight: 600; margin-bottom: 8px;">Create User Task:</div>
            <input type="text" id="taskTitle" class="input-field" placeholder="Task Title..." value="Complete Practical 7" />
            <input type="text" id="taskDesc" class="input-field" placeholder="Task Description..." value="Implement JWT auth and middleware pipeline" />
            <select id="taskPriority" class="input-field" style="margin-bottom: 8px;">
              <option value="high">Priority: High</option>
              <option value="medium" selected>Priority: Medium</option>
              <option value="low">Priority: Low</option>
            </select>
            <button class="btn-post" onclick="handleCreateTask()">POST /api/tasks</button>
          </div>

          <div style="border-top: 1px solid var(--border); padding-top: 12px;" class="btn-group">
            <button onclick="sendReq('GET', '/api/tasks/trigger-error')">💥 Test 500 Error</button>
            <button onclick="sendReq('GET', '/undefined-route')">🚫 Test 404 Handler</button>
          </div>
        </div>
      </div>

      <!-- Right Column: Live Response & Logs Viewer -->
      <div>
        <div class="card">
          <div class="card-title">📡 Live Response Viewer</div>
          <div id="responseStatus" class="status-badge status-200">Select an action on the left</div>
          <pre id="responseCode">// Output responses will be rendered here in real-time...</pre>
        </div>
      </div>
    </div>
  </div>

  <script>
    let activeToken = localStorage.getItem('token') || '';

    function updateTokenUI() {
      const textEl = document.getElementById('tokenText');
      if (activeToken) {
        textEl.textContent = activeToken.substring(0, 35) + '... (Token Active)';
        textEl.style.color = '#34d399';
      } else {
        textEl.textContent = 'No token stored. Please log in or register.';
        textEl.style.color = 'var(--text-muted)';
      }
    }
    updateTokenUI();

    function clearToken() {
      activeToken = '';
      localStorage.removeItem('token');
      updateTokenUI();
      renderResponse(200, { message: 'Token cleared from browser storage' });
    }

    function renderResponse(status, data) {
      const statusEl = document.getElementById('responseStatus');
      const codeEl = document.getElementById('responseCode');
      statusEl.textContent = 'HTTP ' + status;
      statusEl.className = 'status-badge status-' + status;
      codeEl.textContent = JSON.stringify(data, null, 2);
    }

    async function sendReq(method, path, body = null, headers = {}) {
      const statusEl = document.getElementById('responseStatus');
      const codeEl = document.getElementById('responseCode');
      statusEl.textContent = 'Sending Request...';
      statusEl.className = 'status-badge';

      try {
        const opts = {
          method: method,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...headers }
        };
        if (body) opts.body = JSON.stringify(body);

        const res = await fetch(path, opts);
        const data = await res.json().catch(() => ({}));
        renderResponse(res.status, data);
        return { status: res.status, data };
      } catch (err) {
        statusEl.textContent = 'Network Error';
        statusEl.className = 'status-badge status-500';
        codeEl.textContent = err.message;
      }
    }

    async function sendAuthReq(method, path, body = null) {
      const headers = {};
      if (activeToken) {
        headers['Authorization'] = 'Bearer ' + activeToken;
      }
      return sendReq(method, path, body, headers);
    }

    async function handleRegister() {
      const name = document.getElementById('authName').value;
      const email = document.getElementById('authEmail').value;
      const password = document.getElementById('authPass').value;
      await sendReq('POST', '/api/auth/register', { name, email, password });
    }

    async function handleLogin() {
      const email = document.getElementById('authEmail').value;
      const password = document.getElementById('authPass').value;
      const res = await sendReq('POST', '/api/auth/login', { email, password });
      if (res && res.data && res.data.data && res.data.data.token) {
        activeToken = res.data.data.token;
        localStorage.setItem('token', activeToken);
        updateTokenUI();
      }
    }

    async function handleCreateTask() {
      const title = document.getElementById('taskTitle').value;
      const description = document.getElementById('taskDesc').value;
      const priority = document.getElementById('taskPriority').value;
      await sendAuthReq('POST', '/api/tasks', { title, description, priority });
    }
  </script>
</body>
</html>
    `);
  }

  res.status(200).json({
    name: 'Student Portfolio - Task Manager RESTful API',
    version: '2.0.0',
    practical: 'Practical 7: Authentication and Middleware Pipeline',
    status: 'online',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      getMe: 'GET /api/auth/me (Protected)',
      getAllTasks: 'GET /api/tasks (Protected)',
      getTaskById: 'GET /api/tasks/:id (Protected)',
      createTask: 'POST /api/tasks (Protected)',
      updateTask: 'PUT /api/tasks/:id (Protected)',
      deleteTask: 'DELETE /api/tasks/:id (Protected)',
      triggerErrorTest: 'GET /api/tasks/trigger-error'
    }
  });
});

// Endpoint to trigger a deliberate error (for centralized error handler testing)
app.get('/api/tasks/trigger-error', (req, res, next) => {
  const testError = new Error('Deliberate internal server error to demonstrate global error handling middleware');
  testError.status = 500;
  next(testError);
});

// Support backward compatible route for error trigger
app.get('/tasks/trigger-error', (req, res, next) => {
  const testError = new Error('Deliberate internal server error to demonstrate global error handling middleware');
  testError.status = 500;
  next(testError);
});

// ==========================================
// 3. API Routes Mounting
// ==========================================
// Auth endpoints: /api/auth and /auth
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

// Task endpoints: /api/tasks and /tasks
app.use('/api/tasks', taskRoutes);
app.use('/tasks', taskRoutes);

// ==========================================
// 4. 404 & Centralized Error Middleware
// ==========================================
app.use(notFoundHandler);
app.use(errorHandler);

// Start Express Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Task Manager API Server running on port ${PORT}`);
    console.log(`🔒 Authentication: JWT & bcryptjs enabled`);
    console.log(`📡 Endpoints available:`);
    console.log(`   - POST   /api/auth/register`);
    console.log(`   - POST   /api/auth/login`);
    console.log(`   - GET    /api/auth/me (Bearer Token)`);
    console.log(`   - GET    /api/tasks (Bearer Token)`);
    console.log(`   - GET    /api/tasks/:id (Bearer Token)`);
    console.log(`   - POST   /api/tasks (Bearer Token)`);
    console.log(`   - PUT    /api/tasks/:id (Bearer Token)`);
    console.log(`   - DELETE /api/tasks/:id (Bearer Token)`);
    console.log(`====================================================`);
  });
}

module.exports = app;
