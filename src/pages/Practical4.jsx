import React, { useState, useEffect } from 'react';

function Practical4() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [logs, setLogs] = useState([]);

  const API_BASE = 'http://localhost:5000';

  const addLog = (method, url, status, data) => {
    const entry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      method,
      url,
      status,
      data
    };
    setLogs(prev => [entry, ...prev]);
  };

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/tasks`);
      const data = await res.json();
      if (res.ok) {
        setTasks(data.data || []);
        addLog('GET', '/tasks', res.status, data);
      } else {
        throw new Error(data.message || 'Failed to fetch tasks');
      }
    } catch (err) {
      setError(err.message);
      addLog('GET', '/tasks', 500, { error: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, completed: false })
      });
      const data = await res.json();
      addLog('POST', '/tasks', res.status, data);
      if (res.ok) {
        setTitle('');
        setDescription('');
        fetchTasks();
      }
    } catch (err) {
      addLog('POST', '/tasks', 500, { error: err.message });
    }
  };

  const handleToggleTask = async (task) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      });
      const data = await res.json();
      addLog('PUT', `/tasks/${task.id}`, res.status, data);
      fetchTasks();
    } catch (err) {
      addLog('PUT', `/tasks/${task.id}`, 500, { error: err.message });
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      addLog('DELETE', `/tasks/${id}`, res.status, data);
      fetchTasks();
    } catch (err) {
      addLog('DELETE', `/tasks/${id}`, 500, { error: err.message });
    }
  };

  const handleTestEdgeCase = async (endpoint, options = {}) => {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, options);
      const data = await res.json();
      addLog(options.method || 'GET', endpoint, res.status, data);
    } catch (err) {
      addLog(options.method || 'GET', endpoint, 500, { error: err.message });
    }
  };

  return (
    <div className="portfolio-page practical4-page">
      <style>{`
        .p4-header {
          background: rgba(139, 92, 246, 0.08);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
        }
        .p4-title {
          font-family: var(--font-mono);
          color: #a78bfa;
          font-size: 1.4rem;
          margin-bottom: 8px;
        }
        .p4-tags { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
        .p4-tag {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 20px;
          background: rgba(255,255,255,0.06);
          color: var(--text-secondary);
        }

        .p4-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        @media (max-width: 868px) { .p4-grid { grid-template-columns: 1fr; } }

        .p4-box {
          background: var(--card-bg, rgba(30, 41, 59, 0.5));
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .p4-box-title { font-weight: 700; margin-bottom: 14px; font-size: 1.05rem; }

        .task-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: rgba(0,0,0,0.2);
          border-radius: 8px;
          margin-bottom: 8px;
        }
        .task-title { font-weight: 600; font-size: 0.95rem; }
        .task-desc { font-size: 0.82rem; color: var(--text-secondary); }
        .completed { text-decoration: line-through; opacity: 0.6; }

        .btn-action {
          padding: 6px 12px;
          font-size: 0.8rem;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          font-weight: 600;
        }
        .btn-toggle { background: #3b82f6; color: #fff; margin-right: 6px; }
        .btn-delete { background: #ef4444; color: #fff; }

        .log-entry {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          padding: 8px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .log-method { font-weight: 700; padding: 2px 6px; border-radius: 4px; }
        .log-200, .log-201 { background: rgba(16, 185, 129, 0.2); color: #34d399; }
        .log-400, .log-404 { background: rgba(245, 158, 11, 0.2); color: #fbbf24; }
        .log-500 { background: rgba(239, 68, 68, 0.2); color: #f87171; }
      `}</style>

      <div className="p4-header">
        <div className="p4-title">TASK MANAGER RESTful API</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Design and implement a complete Task Management backend with custom middleware logging, header check, ID validation, 404 handler, and global error handling.
        </p>
        <div className="p4-tags">
          <span className="p4-tag">Express Middleware Pipeline</span>
          <span className="p4-tag">In-Memory CRUD</span>
          <span className="p4-tag">Centralized Error Handling</span>
        </div>
      </div>

      <div className="p4-grid">
        <div>
          <div className="p4-box">
            <div className="p4-box-title">➕ Create New Task (POST /tasks)</div>
            <form onSubmit={handleCreateTask}>
              <input
                type="text"
                placeholder="Task Title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '10px', marginBottom: '8px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: '#fff', borderRadius: '6px' }}
              />
              <input
                type="text"
                placeholder="Task Description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '100%', padding: '10px', marginBottom: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: '#fff', borderRadius: '6px' }}
              />
              <button type="submit" style={{ background: '#8b5cf6', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                Create Task
              </button>
            </form>
          </div>

          <div className="p4-box">
            <div className="p4-box-title">📋 Live Task List (GET /tasks)</div>
            {loading ? (
              <p>Loading tasks from Express server...</p>
            ) : error ? (
              <p style={{ color: '#ef4444' }}>Server Error: {error}. Ensure `node server.js` is running on port 5000.</p>
            ) : tasks.length === 0 ? (
              <p>No tasks found.</p>
            ) : (
              tasks.map(t => (
                <div key={t.id} className="task-item">
                  <div>
                    <div className={`task-title ${t.completed ? 'completed' : ''}`}>#{t.id} {t.title}</div>
                    <div className="task-desc">{t.description || 'No description'}</div>
                  </div>
                  <div>
                    <button className="btn-action btn-toggle" onClick={() => handleToggleTask(t)}>
                      {t.completed ? 'Undo' : 'Done'}
                    </button>
                    <button className="btn-action btn-delete" onClick={() => handleDeleteTask(t.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p4-box">
            <div className="p4-box-title">⚡ Test Middleware Edge Cases</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button className="btn-action" style={{ background: '#f59e0b', color: '#fff' }} onClick={() => handleTestEdgeCase('/tasks/abc')}>
                Invalid ID (400)
              </button>
              <button className="btn-action" style={{ background: '#3b82f6', color: '#fff' }} onClick={() => handleTestEdgeCase('/tasks/999')}>
                Non-existent ID (404)
              </button>
              <button className="btn-action" style={{ background: '#ef4444', color: '#fff' }} onClick={() => handleTestEdgeCase('/tasks/trigger-error')}>
                Trigger 500 Error
              </button>
              <button className="btn-action" style={{ background: '#6b7280', color: '#fff' }} onClick={() => handleTestEdgeCase('/undefined-route')}>
                Undefined Route (404)
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="p4-box">
            <div className="p4-box-title">📡 Real-Time Console Response Logs</div>
            {logs.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No request logs captured yet.</p>
            ) : (
              logs.map(log => (
                <div key={log.id} className="log-entry">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>
                      <span className={`log-method log-${log.status}`}>{log.method}</span> {log.url}
                    </span>
                    <span className={`log-${log.status}`}>HTTP {log.status}</span>
                  </div>
                  <pre style={{ background: '#000', padding: '8px', borderRadius: '4px', color: '#a78bfa', overflowX: 'auto' }}>
                    {JSON.stringify(log.data, null, 2)}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Practical4;
