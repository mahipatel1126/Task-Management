import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  getStoredToken,
  getStoredUser,
  onAuthChange
} from '../services/api';

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  completed: false
};

function TaskManager() {
  // Auth state
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authFieldErrors, setAuthFieldErrors] = useState([]);
  const [authSuccess, setAuthSuccess] = useState('');

  // Task state
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'completed' | 'pending'

  // Subscribe to auth state updates
  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setCurrentUser(user);
      if (!user) {
        setTasks([]);
      }
    });
    return unsubscribe;
  }, []);

  // Check existing token on mount
  useEffect(() => {
    const token = getStoredToken();
    if (token && !currentUser) {
      getMe()
        .then((user) => setCurrentUser(user))
        .catch(() => {
          logoutUser();
          setCurrentUser(null);
        });
    }
  }, [currentUser]);

  // Load Tasks when authenticated
  const loadTasks = useCallback(async () => {
    if (!getStoredToken()) return;

    setLoading(true);
    setError('');
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Unable to load tasks from the backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadTasks();
    }
  }, [currentUser, loadTasks]);

  // Auto clear notifications
  const triggerFeedbackTimeout = (setter) => {
    setTimeout(() => {
      setter('');
    }, 3500);
  };

  // Auth Form Handlers
  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
    setAuthError('');
    setAuthFieldErrors([]);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthFieldErrors([]);
    setAuthSuccess('');
    setAuthLoading(true);

    try {
      if (authTab === 'register') {
        const res = await registerUser(authForm);
        setAuthSuccess('Registration successful! Logging you in...');
        // Auto-login after registration
        const loginData = await loginUser({
          email: authForm.email,
          password: authForm.password
        });
        setCurrentUser(loginData.user);
        setAuthForm({ name: '', email: '', password: '' });
      } else {
        const loginData = await loginUser({
          email: authForm.email,
          password: authForm.password
        });
        setCurrentUser(loginData.user);
        setAuthSuccess('Login successful!');
        setAuthForm({ name: '', email: '', password: '' });
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
      if (err.errors && Array.isArray(err.errors)) {
        setAuthFieldErrors(err.errors);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setTasks([]);
    setEditingId(null);
    setForm(emptyForm);
    setAuthSuccess('You have logged out successfully.');
    triggerFeedbackTimeout(setAuthSuccess);
  };

  // Task Form Handlers
  const handleTaskChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError('Task title is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      if (editingId) {
        const updatedTask = await updateTask(editingId, {
          title: form.title,
          description: form.description,
          priority: form.priority,
          completed: form.completed
        });

        setTasks((prev) =>
          prev.map((task) => ((task.id === editingId || task._id === editingId) ? updatedTask : task))
        );
        setSuccessMessage('Task updated successfully.');
      } else {
        const createdTask = await createTask({
          title: form.title,
          description: form.description,
          priority: form.priority,
          completed: form.completed
        });

        setTasks((prev) => [createdTask, ...prev]);
        setSuccessMessage('Task created successfully.');
      }

      setForm(emptyForm);
      setEditingId(null);
      triggerFeedbackTimeout(setSuccessMessage);
    } catch (err) {
      setError(err.message || 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (task) => {
    const targetId = task.id || task._id;
    setEditingId(targetId);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      completed: Boolean(task.completed)
    });
    setError('');
    setSuccessMessage('');
  };

  const handleDelete = async (taskId) => {
    const confirmed = window.confirm('Are you sure you want to delete this task?');
    if (!confirmed) return;

    setError('');
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((task) => (task.id !== taskId && task._id !== taskId)));
      setSuccessMessage('Task deleted successfully.');
      if (editingId === taskId) {
        setEditingId(null);
        setForm(emptyForm);
      }
      triggerFeedbackTimeout(setSuccessMessage);
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    }
  };

  const toggleCompleted = async (task) => {
    const targetId = task.id || task._id;
    try {
      const updatedTask = await updateTask(targetId, {
        ...task,
        completed: !task.completed
      });
      setTasks((prev) =>
        prev.map((item) => ((item.id === targetId || item._id === targetId) ? updatedTask : item))
      );
      setSuccessMessage(`Task "${task.title}" marked as ${updatedTask.completed ? 'complete' : 'incomplete'}.`);
      triggerFeedbackTimeout(setSuccessMessage);
    } catch (err) {
      setError(err.message || 'Unable to update task status.');
    }
  };

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;
      if (filterStatus === 'completed') return t.completed;
      if (filterStatus === 'pending') return !t.completed;
      return true;
    });
  }, [tasks, searchQuery, filterStatus]);

  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [tasks]);

  return (
    <div className="portfolio-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Task Manager</h2>
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              👤 Logged in as: <strong style={{ color: 'var(--text-primary)' }}>{currentUser.name}</strong> ({currentUser.email})
            </span>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={handleLogout}
              style={{ background: '#ef4444', color: '#fff', padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>

      {/* Practical 7 Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' }}>
        <div className="header-component">
          <h3 className="section-title">Security & Pipeline</h3>
          <p className="bio-text">🔒 JWT Auth + bcryptjs + Protected Routes</p>
        </div>
        <div className="header-component">
          <h3 className="section-title">Backend Architecture</h3>
          <p className="bio-text">Node.js + Express + Mongoose + MongoDB</p>
        </div>
        <div className="header-component">
          <h3 className="section-title">User Isolation</h3>
          <p className="bio-text">
            {currentUser ? `User Tasks: ${taskStats.total} (${taskStats.completed} done, ${taskStats.pending} open)` : 'Authentication required'}
          </p>
        </div>
      </div>

      {/* If Not Authenticated: Display Auth Login / Register Card */}
      {!currentUser ? (
        <div className="about-section" style={{ maxWidth: '520px', margin: '30px auto' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => { setAuthTab('login'); setAuthError(''); setAuthFieldErrors([]); }}
              style={{
                flex: 1,
                padding: '12px',
                background: 'transparent',
                border: 'none',
                borderBottom: authTab === 'login' ? '3px solid var(--accent)' : 'none',
                color: authTab === 'login' ? 'var(--accent)' : 'var(--text-secondary)',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              🔑 Log In
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('register'); setAuthError(''); setAuthFieldErrors([]); }}
              style={{
                flex: 1,
                padding: '12px',
                background: 'transparent',
                border: 'none',
                borderBottom: authTab === 'register' ? '3px solid var(--accent)' : 'none',
                color: authTab === 'register' ? 'var(--accent)' : 'var(--text-secondary)',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              📝 Create Account
            </button>
          </div>

          <h3 className="section-title" style={{ marginTop: 0 }}>
            {authTab === 'login' ? 'Sign In to Your Task Space' : 'Register New Student Account'}
          </h3>
          <p className="bio-text" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
            {authTab === 'login'
              ? 'Enter your credentials to securely access and manage your private tasks.'
              : 'Create an account to start managing isolated tasks with JWT authentication.'}
          </p>

          <form onSubmit={handleAuthSubmit} style={{ display: 'grid', gap: '14px' }}>
            {authTab === 'register' ? (
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', fontWeight: 600 }}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Mahi Patel"
                  value={authForm.name}
                  onChange={handleAuthChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--text-primary)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            ) : null}

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', fontWeight: 600 }}>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="e.g. mahi@example.com"
                value={authForm.email}
                onChange={handleAuthChange}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', fontWeight: 600 }}>Password</label>
              <input
                type="password"
                name="password"
                placeholder={authTab === 'register' ? 'Min. 8 characters' : 'Enter your password'}
                value={authForm.password}
                onChange={handleAuthChange}
                required
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {authError ? (
              <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>
                ⚠️ {authError}
              </div>
            ) : null}

            {authFieldErrors.length > 0 ? (
              <ul style={{ color: '#ef4444', margin: 0, paddingLeft: '20px', fontSize: '0.85rem' }}>
                {authFieldErrors.map((err, idx) => (
                  <li key={idx}>{err.message}</li>
                ))}
              </ul>
            ) : null}

            {authSuccess ? (
              <div style={{ color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>
                ✅ {authSuccess}
              </div>
            ) : null}

            <button
              type="submit"
              className="theme-toggle-btn"
              disabled={authLoading}
              style={{
                background: 'var(--accent)',
                color: '#fff',
                padding: '12px 18px',
                borderRadius: '8px',
                fontWeight: 700,
                border: 'none',
                cursor: authLoading ? 'not-allowed' : 'pointer'
              }}
            >
              {authLoading ? 'Processing Request...' : authTab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      ) : (
        /* Authenticated Task Management Section */
        <>
          {/* Create / Edit Task Card */}
          <div className="about-section" style={{ marginTop: '20px' }}>
            <h3 className="section-title">{editingId ? '✏️ Update Task' : '➕ Create a New Task'}</h3>

            <form onSubmit={handleTaskSubmit} style={{ display: 'grid', gap: '12px' }}>
              <input
                type="text"
                name="title"
                placeholder="Task title (required, max 100 chars)"
                value={form.title}
                onChange={handleTaskChange}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)' }}
              />

              <textarea
                name="description"
                placeholder="Task description (optional, max 500 chars)"
                value={form.description}
                onChange={handleTaskChange}
                rows="3"
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', resize: 'vertical' }}
              />

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '0.9rem' }}>Priority:</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleTaskChange}
                    style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)' }}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                  <input type="checkbox" name="completed" checked={form.completed} onChange={handleTaskChange} />
                  Mark as Completed
                </label>
              </div>

              {error ? (
                <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>
                  ⚠️ {error}
                </div>
              ) : null}
              {successMessage ? (
                <div style={{ color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>
                  ✅ {successMessage}
                </div>
              ) : null}

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="theme-toggle-btn"
                  disabled={submitting}
                  style={{ background: 'var(--accent)', color: '#fff', padding: '10px 18px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                >
                  {submitting ? 'Saving...' : editingId ? 'Update Task' : 'Save Task'}
                </button>
                {editingId ? (
                  <button
                    type="button"
                    className="theme-toggle-btn"
                    onClick={() => { setEditingId(null); setForm(emptyForm); setError(''); setSuccessMessage(''); }}
                    style={{ background: 'transparent', border: '1px solid var(--border)', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </div>

          {/* Task List Section with Filter & Search */}
          <div className="skills-section" style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <h3 className="section-title" style={{ margin: 0 }}>Your Tasks</h3>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="🔍 Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', fontSize: '0.85rem' }}
                >
                  <option value="all">All Tasks</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p className="bio-text">🔄 Loading tasks securely from the backend...</p>
            ) : filteredTasks.length === 0 ? (
              <p className="bio-text">
                {tasks.length === 0 ? 'No tasks found. Create your first task using the form above!' : 'No tasks match your search filter.'}
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {filteredTasks.map((task) => {
                  const taskId = task.id || task._id;
                  const priorityColor =
                    task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#f59e0b' : '#3b82f6';

                  return (
                    <div
                      key={taskId}
                      style={{
                        padding: '14px 16px',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        background: 'rgba(255, 255, 255, 0.02)'
                      }}
                    >
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              fontWeight: 700,
                              fontSize: '1.05rem',
                              textDecoration: task.completed ? 'line-through' : 'none',
                              color: task.completed ? 'var(--text-secondary)' : 'var(--text-primary)'
                            }}
                          >
                            {task.title}
                          </span>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              border: `1px solid ${priorityColor}`,
                              color: priorityColor,
                              fontWeight: 600,
                              textTransform: 'uppercase'
                            }}
                          >
                            {task.priority || 'medium'}
                          </span>
                        </div>

                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
                          {task.description || 'No description provided'}
                        </div>

                        <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Status: {task.completed ? '✅ Completed' : '⏳ Pending'}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="theme-toggle-btn"
                          onClick={() => toggleCompleted(task)}
                          style={{ background: '#10b981', color: '#fff', padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                        >
                          {task.completed ? '↩️ Undo' : '✔️ Done'}
                        </button>
                        <button
                          type="button"
                          className="theme-toggle-btn"
                          onClick={() => handleEdit(task)}
                          style={{ background: '#f59e0b', color: '#fff', padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          className="theme-toggle-btn"
                          onClick={() => handleDelete(taskId)}
                          style={{ background: '#ef4444', color: '#fff', padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default TaskManager;
