/**
 * Practical 4: Task Manager RESTful API with Express Middleware Pipeline
 * 
 * Objectives & Features:
 * 1. Express server initialization & global express.json() parsing.
 * 2. Request Logging Middleware (Method, URL, Timestamp).
 * 3. Content-Type Validation Middleware (POST/PUT header check).
 * 4. Route-Specific Task ID Validation Middleware.
 * 5. Complete CRUD endpoints (GET /tasks, GET /tasks/:id, POST /tasks, PUT /tasks/:id, DELETE /tasks/:id).
 * 6. Custom 404 Handler for undefined routes.
 * 7. Centralized Global Error Handler Middleware (placed last).
 * 8. GET / Landing page with Interactive Browser API Tester UI & API Documentation.
 */

const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for student portfolio frontend requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// ==========================================
// 1. Built-in Body Parsing Middleware
// ==========================================
app.use(express.json());

// ==========================================
// 2. Request Logging Middleware (Global)
// ==========================================
// Logs HTTP method, requested URL, and ISO timestamp for every incoming request
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[LOG] ${req.method} ${req.url} - ${timestamp}`);
  next();
});

// ==========================================
// 3. Content-Type Validation Middleware (Supplementary Task 1)
// ==========================================
// Rejects POST/PUT requests missing a 'Content-Type: application/json' header
app.use((req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    const contentType = req.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'POST and PUT requests must include "Content-Type: application/json" header'
      });
    }
  }
  next();
});

// ==========================================
// In-Memory Data Store (Temporary Storage)
// ==========================================
let tasks = [
  {
    id: 1,
    title: 'Learn Express Middleware Pipeline',
    description: 'Understand request lifecycle, req, res, and calling next()',
    completed: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: 'Build RESTful API Endpoints',
    description: 'Implement GET, POST, PUT, DELETE with appropriate status codes',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    title: 'Implement Centralized Error Handler',
    description: 'Catch unhandled exceptions cleanly as the final middleware',
    completed: false,
    createdAt: new Date().toISOString()
  }
];
let nextTaskId = 4;

// ==========================================
// 4. Route-Specific Middleware (Supplementary Task 2)
// ==========================================
// Validates that :id parameter is a positive integer before reaching route handlers
const validateTaskId = (req, res, next) => {
  const idParam = req.params.id;
  const taskId = Number(idParam);

  if (!Number.isInteger(taskId) || taskId <= 0) {
    return res.status(400).json({
      error: 'Invalid Task ID format',
      message: `Task ID '${idParam}' is invalid. ID must be a positive integer.`
    });
  }

  req.taskId = taskId; // Attach sanitized integer ID to request object
  next();
};

// ==========================================
// 5. RESTful API Routes (CRUD Endpoints)
// ==========================================

// GET / - Root API Landing Page & Interactive Dashboard for Browser
app.get('/', (req, res) => {
  if (req.headers.accept && req.headers.accept.includes('text/html')) {
    return res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Practical 4 - Task Manager REST API Dashboard</title>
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
    .container { max-width: 1100px; margin: 0 auto; }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 30px;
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
    
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    @media (max-width: 868px) { .grid { grid-template-columns: 1fr; } }
    
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
    }
    .card-title {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .btn-group { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
    button, .btn {
      background: #334155;
      color: #fff;
      border: 1px solid #475569;
      padding: 10px 16px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
    }
    button:hover, .btn:hover { background: var(--primary); border-color: var(--primary); }
    
    .btn-get { border-color: #3b82f6; color: #60a5fa; }
    .btn-post { border-color: #10b981; color: #34d399; }
    .btn-put { border-color: #f59e0b; color: #fbbf24; }
    .btn-delete { border-color: #ef4444; color: #f87171; }
    
    .input-field {
      width: 100%;
      background: #0f172a;
      border: 1px solid var(--border);
      color: #fff;
      padding: 10px 14px;
      border-radius: 8px;
      margin-bottom: 12px;
      font-family: inherit;
    }
    .input-field:focus { outline: none; border-color: var(--primary); }
    
    pre {
      background: #090d16;
      border: 1px solid var(--border);
      padding: 16px;
      border-radius: 8px;
      font-family: var(--font-code);
      font-size: 0.85rem;
      color: #e2e8f0;
      overflow-x: auto;
      max-height: 400px;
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
    .status-400, .status-404 { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .status-500 { background: rgba(239,68,68,0.2); color: #f87171; }
    
    .endpoints-list { list-style: none; }
    .endpoints-list li {
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .endpoints-list li:last-child { border-bottom: none; }
    .method-tag {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 4px;
      font-family: var(--font-code);
    }
    .tag-get { background: rgba(59,130,246,0.2); color: #60a5fa; }
    .tag-post { background: rgba(16,185,129,0.2); color: #34d399; }
    .tag-put { background: rgba(245,158,11,0.2); color: #fbbf24; }
    .tag-delete { background: rgba(239,68,68,0.2); color: #f87171; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>⚡ Practical 4: Task Manager REST API</h1>
        <div class="subtitle">Student Portfolio - Express Middleware Pipeline & Centralized Error Handling</div>
      </div>
      <div class="badge">
        <span class="badge-dot"></span> Server Active (Port ${PORT})
      </div>
    </header>

    <div class="grid">
      <!-- Left Column: Interactive Endpoint Tester -->
      <div>
        <div class="card">
          <div class="card-title">🧪 Interactive Endpoint Tester</div>
          
          <div class="btn-group">
            <button class="btn-get" onclick="sendReq('GET', '/tasks')">GET /tasks</button>
            <button class="btn-get" onclick="sendReq('GET', '/tasks/1')">GET /tasks/1</button>
            <button class="btn-get" onclick="sendReq('GET', '/tasks/abc')">GET /tasks/abc (ID Check)</button>
          </div>

          <div style="margin-top: 15px; margin-bottom: 15px; border-top: 1px solid var(--border); padding-top: 15px;">
            <div style="font-size: 0.9rem; font-weight: 600; margin-bottom: 8px;">Create New Task (POST /tasks):</div>
            <input type="text" id="postTitle" class="input-field" placeholder="Task Title..." value="Portfolio Task Entry" />
            <input type="text" id="postDesc" class="input-field" placeholder="Task Description..." value="Testing from student portfolio server" />
            <button class="btn-post" onclick="createTask()">POST /tasks</button>
          </div>

          <div style="margin-top: 15px; border-top: 1px solid var(--border); padding-top: 15px;" class="btn-group">
            <button class="btn-put" onclick="sendReq('PUT', '/tasks/1', { title: 'Updated Task Title', completed: true })">PUT /tasks/1</button>
            <button class="btn-delete" onclick="sendReq('DELETE', '/tasks/1')">DELETE /tasks/1</button>
            <button onclick="sendReq('GET', '/tasks/trigger-error')">💥 Test 500 Error</button>
            <button onclick="sendReq('GET', '/undefined-route')">🚫 Test 404 Handler</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title">📚 API Route Specification</div>
          <ul class="endpoints-list">
            <li>
              <div><span class="method-tag tag-get">GET</span> <code style="font-family:var(--font-code)">/tasks</code></div>
              <div style="color:var(--text-muted); font-size:0.85rem;">Fetch all tasks (Status: 200)</div>
            </li>
            <li>
              <div><span class="method-tag tag-get">GET</span> <code style="font-family:var(--font-code)">/tasks/:id</code></div>
              <div style="color:var(--text-muted); font-size:0.85rem;">Fetch single task by ID (Status: 200 / 404)</div>
            </li>
            <li>
              <div><span class="method-tag tag-post">POST</span> <code style="font-family:var(--font-code)">/tasks</code></div>
              <div style="color:var(--text-muted); font-size:0.85rem;">Create new task (Status: 201)</div>
            </li>
            <li>
              <div><span class="method-tag tag-put">PUT</span> <code style="font-family:var(--font-code)">/tasks/:id</code></div>
              <div style="color:var(--text-muted); font-size:0.85rem;">Update task by ID (Status: 200 / 404)</div>
            </li>
            <li>
              <div><span class="method-tag tag-delete">DELETE</span> <code style="font-family:var(--font-code)">/tasks/:id</code></div>
              <div style="color:var(--text-muted); font-size:0.85rem;">Delete task by ID (Status: 200 / 404)</div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Right Column: Live Response & Logs Viewer -->
      <div>
        <div class="card">
          <div class="card-title">📡 Live Response Viewer</div>
          <div id="responseStatus" class="status-badge status-200">Select an endpoint above</div>
          <pre id="responseCode">// Click any endpoint button on the left to see live JSON response...</pre>
        </div>

        <div class="card">
          <div class="card-title">📖 Quick Direct Endpoints</div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <a href="/tasks" target="_blank" class="btn btn-get">🌐 Open Direct Endpoint: GET /tasks</a>
            <a href="/tasks/1" target="_blank" class="btn btn-get">🌐 Open Direct Endpoint: GET /tasks/1</a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    async function sendReq(method, path, body = null) {
      const statusEl = document.getElementById('responseStatus');
      const codeEl = document.getElementById('responseCode');
      
      statusEl.textContent = 'Sending Request...';
      statusEl.className = 'status-badge';
      
      try {
        const opts = {
          method: method,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        };
        if (body) opts.body = JSON.stringify(body);

        const res = await fetch(path, opts);
        const data = await res.json();
        
        statusEl.textContent = 'HTTP ' + res.status + ' (' + res.statusText + ')';
        statusEl.className = 'status-badge status-' + res.status;
        codeEl.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        statusEl.textContent = 'Network Error';
        statusEl.className = 'status-badge status-500';
        codeEl.textContent = err.message;
      }
    }

    function createTask() {
      const title = document.getElementById('postTitle').value;
      const description = document.getElementById('postDesc').value;
      sendReq('POST', '/tasks', { title, description });
    }
  </script>
</body>
</html>
    `);
  }

  res.status(200).json({
    name: 'Student Portfolio - Task Manager RESTful API',
    version: '1.0.0',
    practical: 'Practical 4: Building a RESTful API with Node.js and Express',
    status: 'online',
    endpoints: {
      getAllTasks: 'GET /tasks',
      getTaskById: 'GET /tasks/:id',
      createTask: 'POST /tasks',
      updateTask: 'PUT /tasks/:id',
      deleteTask: 'DELETE /tasks/:id',
      triggerErrorTest: 'GET /tasks/trigger-error'
    }
  });
});

// Endpoint to trigger a deliberate error (for live error handler testing)
app.get('/tasks/trigger-error', (req, res, next) => {
  const testError = new Error('Deliberate internal server error to demonstrate global error handling middleware');
  testError.status = 500;
  next(testError);
});

// GET /tasks - Retrieve all tasks (with optional filter)
app.get('/tasks', (req, res) => {
  let result = [...tasks];

  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    result = result.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
  }

  if (req.query.completed !== undefined) {
    const isCompleted = req.query.completed === 'true';
    result = result.filter(t => t.completed === isCompleted);
  }

  res.status(200).json({
    status: 'success',
    count: result.length,
    data: result
  });
});

// GET /tasks/:id - Retrieve a single task by ID (uses validateTaskId middleware)
app.get('/tasks/:id', validateTaskId, (req, res) => {
  const task = tasks.find(t => t.id === req.taskId);
  
  if (!task) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `Task with ID ${req.taskId} does not exist.`
    });
  }

  res.status(200).json({
    status: 'success',
    data: task
  });
});

// POST /tasks - Create a new task (Status: 201 Created)
app.post('/tasks', (req, res) => {
  const { title, description, completed } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Task "title" is required and must be a non-empty string.'
    });
  }

  const newTask = {
    id: nextTaskId++,
    title: title.trim(),
    description: description ? description.trim() : '',
    completed: Boolean(completed),
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);

  res.status(201).json({
    status: 'success',
    message: 'Task created successfully',
    data: newTask
  });
});

// PUT /tasks/:id - Update an existing task (uses validateTaskId middleware)
app.put('/tasks/:id', validateTaskId, (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.taskId);

  if (taskIndex === -1) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `Task with ID ${req.taskId} does not exist.`
    });
  }

  const { title, description, completed } = req.body;

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Task "title" cannot be empty.'
    });
  }

  const existingTask = tasks[taskIndex];
  const updatedTask = {
    ...existingTask,
    title: title !== undefined ? title.trim() : existingTask.title,
    description: description !== undefined ? description.trim() : existingTask.description,
    completed: completed !== undefined ? Boolean(completed) : existingTask.completed,
    updatedAt: new Date().toISOString()
  };

  tasks[taskIndex] = updatedTask;

  res.status(200).json({
    status: 'success',
    message: 'Task updated successfully',
    data: updatedTask
  });
});

// DELETE /tasks/:id - Delete a task by ID (uses validateTaskId middleware)
app.delete('/tasks/:id', validateTaskId, (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.taskId);

  if (taskIndex === -1) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `Task with ID ${req.taskId} does not exist.`
    });
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];

  res.status(200).json({
    status: 'success',
    message: `Task with ID ${req.taskId} deleted successfully`,
    data: deletedTask
  });
});

// ==========================================
// 6. Custom 404 Handler for Undefined Routes (Supplementary Task 3)
// ==========================================
app.use((req, res) => {
  res.status(404).json({
    error: 'Route Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    path: req.originalUrl
  });
});

// ==========================================
// 7. Global Error Handling Middleware (Final Middleware)
// ==========================================
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR STACK TRACE]:\n', err.stack || err);

  const statusCode = err.status || err.statusCode || 500;
  
  res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal Server Error' : 'Application Error',
    message: err.message || 'An unexpected error occurred on the server',
    timestamp: new Date().toISOString()
  });
});

// Start Express Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Task Manager API Server running on port ${PORT}`);
    console.log(`📡 Endpoints available:`);
    console.log(`   - GET    /`);
    console.log(`   - GET    /tasks`);
    console.log(`   - GET    /tasks/:id`);
    console.log(`   - POST   /tasks`);
    console.log(`   - PUT    /tasks/:id`);
    console.log(`   - DELETE /tasks/:id`);
    console.log(`   - GET    /tasks/trigger-error (Test Error Handler)`);
    console.log(`====================================================`);
  });
}

module.exports = app;
