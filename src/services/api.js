const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const TOKEN_KEY = 'practical7_auth_token';
const USER_KEY = 'practical7_auth_user';

// Listeners for 401 Unauthorized / token expiration
const authListeners = new Set();

export function onAuthChange(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

function notifyAuthChange(user) {
  authListeners.forEach((listener) => listener(user));
}

// Token and User persistence
export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const data = localStorage.getItem(USER_KEY);
  try {
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange(user);
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChange(null);
}

// Centralized Response and Error Handler
async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // 401 Handling: Token invalid or expired
    if (response.status === 401) {
      clearAuthSession();
      const errorMessage = data.message || 'Session expired or unauthorized. Please log in again.';
      const err = new Error(errorMessage);
      err.status = 401;
      err.errors = data.errors;
      throw err;
    }

    const err = new Error(data.message || data.error || 'Request failed');
    err.status = response.status;
    err.errors = data.errors || [];
    throw err;
  }

  return data;
}

// Helper to make authenticated requests
async function authFetch(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  return handleResponse(response);
}

// ==========================================
// Authentication API Endpoints
// ==========================================

export async function registerUser({ name, email, password }) {
  const response = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name, email, password })
  });

  const result = await handleResponse(response);
  return result;
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const result = await handleResponse(response);
  if (result.data && result.data.token) {
    saveAuthSession(result.data.token, result.data.user);
  }
  return result.data;
}

export async function getMe() {
  const result = await authFetch('/api/auth/me');
  return result.data ? result.data.user : null;
}

export function logoutUser() {
  clearAuthSession();
}

// ==========================================
// Protected Task API Endpoints
// ==========================================

export async function getTasks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.completed !== undefined) params.append('completed', filters.completed);
  if (filters.priority) params.append('priority', filters.priority);

  const query = params.toString() ? `?${params.toString()}` : '';
  const result = await authFetch(`/api/tasks${query}`);
  return result.data || [];
}

export async function getTaskById(id) {
  const result = await authFetch(`/api/tasks/${id}`);
  return result.data;
}

export async function createTask(taskData) {
  const result = await authFetch('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  });
  return result.data;
}

export async function updateTask(id, taskData) {
  const result = await authFetch(`/api/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  });
  return result.data;
}

export async function deleteTask(id) {
  const result = await authFetch(`/api/tasks/${id}`, {
    method: 'DELETE'
  });
  return result;
}

export { API_BASE };
