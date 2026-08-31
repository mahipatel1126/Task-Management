import { useEffect, useMemo, useState } from 'react';
import { createTask, deleteTask, getTasks, updateTask } from '../services/api';

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  completed: false
};

function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingId, setEditingId] = useState(null);

  const loadTasks = async () => {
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
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const taskCount = useMemo(() => tasks.length, [tasks]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const clearFeedback = () => {
    setTimeout(() => {
      setSuccessMessage('');
    }, 2500);
  };

  const handleSubmit = async (event) => {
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

        setTasks((prev) => prev.map((task) => (task.id === editingId ? updatedTask : task)));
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
      clearFeedback();
    } catch (err) {
      setError(err.message || 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority || 'medium',
      completed: Boolean(task.completed)
    });
    setError('');
    setSuccessMessage('');
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this task?');
    if (!confirmed) return;

    setError('');
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      setSuccessMessage('Task deleted successfully.');
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      clearFeedback();
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    }
  };

  const toggleCompleted = async (task) => {
    try {
      const updatedTask = await updateTask(task.id, {
        ...task,
        completed: !task.completed
      });
      setTasks((prev) => prev.map((item) => (item.id === task.id ? updatedTask : item)));
      setSuccessMessage(`Task "${task.title}" marked as ${updatedTask.completed ? 'complete' : 'incomplete'}.`);
      clearFeedback();
    } catch (err) {
      setError(err.message || 'Unable to update task status.');
    }
  };

  return (
    <div className="portfolio-page">
      <h2 className="page-title">Task Manager</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div className="header-component">
          <h3 className="section-title">Overview</h3>
          <p className="bio-text">Total tasks: {taskCount}</p>
        </div>
        <div className="header-component">
          <h3 className="section-title">Backend</h3>
          <p className="bio-text">MongoDB + Express + React integration</p>
        </div>
      </div>

      <div className="about-section">
        <h3 className="section-title">{editingId ? 'Update Task' : 'Create a New Task'}</h3>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
          <input
            type="text"
            name="title"
            placeholder="Task title"
            value={form.title}
            onChange={handleChange}
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)' }}
          />

          <textarea
            name="description"
            placeholder="Task description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', resize: 'vertical' }}
          />

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)' }}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" name="completed" checked={form.completed} onChange={handleChange} />
              Completed
            </label>
          </div>

          {error ? <div style={{ color: '#ef4444' }}>{error}</div> : null}
          {successMessage ? <div style={{ color: '#22c55e' }}>{successMessage}</div> : null}

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="theme-toggle-btn" disabled={submitting} style={{ background: 'var(--accent)', color: '#fff', padding: '10px 18px', borderRadius: '8px' }}>
              {submitting ? 'Saving...' : editingId ? 'Update Task' : 'Create Task'}
            </button>
            {editingId ? (
              <button type="button" className="theme-toggle-btn" onClick={() => { setEditingId(null); setForm(emptyForm); setError(''); setSuccessMessage(''); }} style={{ background: 'transparent', border: '1px solid var(--border)', padding: '10px 18px', borderRadius: '8px' }}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="skills-section">
        <h3 className="section-title">Task List</h3>

        {loading ? (
          <p className="bio-text">Loading tasks from the backend...</p>
        ) : tasks.length === 0 ? (
          <p className="bio-text">No tasks yet. Create the first one above.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {tasks.map((task) => (
              <div key={task.id} style={{ padding: '12px 14px', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, textDecoration: task.completed ? 'line-through' : 'none' }}>
                    {task.title}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {task.description || 'No description'}
                  </div>
                  <div style={{ marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {task.priority} • {task.completed ? 'Completed' : 'Pending'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button type="button" className="theme-toggle-btn" onClick={() => toggleCompleted(task)} style={{ background: '#10b981', color: '#fff', padding: '8px 12px', borderRadius: '8px' }}>
                    {task.completed ? 'Undo' : 'Done'}
                  </button>
                  <button type="button" className="theme-toggle-btn" onClick={() => handleEdit(task)} style={{ background: '#f59e0b', color: '#fff', padding: '8px 12px', borderRadius: '8px' }}>
                    Edit
                  </button>
                  <button type="button" className="theme-toggle-btn" onClick={() => handleDelete(task.id)} style={{ background: '#ef4444', color: '#fff', padding: '8px 12px', borderRadius: '8px' }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskManager;
