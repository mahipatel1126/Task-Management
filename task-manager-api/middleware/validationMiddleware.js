const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validation for User Registration
const validateRegister = (req, res, next) => {
  const errors = [];
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Name is required' });
  }

  if (!email || typeof email !== 'string' || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  } else if (password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters long' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Sanitize fields
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

// Validation for User Login
const validateLogin = (req, res, next) => {
  const errors = [];
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Sanitize email
  req.body.email = email.trim().toLowerCase();
  next();
};

// Validation for Task Creation / Update
const validateTask = (req, res, next) => {
  const errors = [];
  const isPost = req.method === 'POST';
  const { title, description, priority, completed } = req.body || {};

  if (isPost || title !== undefined) {
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Title is required' });
    } else if (title.trim().length > 100) {
      errors.push({ field: 'title', message: 'Title cannot exceed 100 characters' });
    }
  }

  if (description !== undefined && typeof description === 'string' && description.trim().length > 500) {
    errors.push({ field: 'description', message: 'Description cannot exceed 500 characters' });
  }

  if (priority !== undefined) {
    const validPriorities = ['low', 'medium', 'high'];
    if (!validPriorities.includes(String(priority).toLowerCase())) {
      errors.push({ field: 'priority', message: 'Priority must be low, medium, or high' });
    }
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push({ field: 'completed', message: 'Completed must be a boolean value' });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Sanitize task input
  if (title !== undefined && typeof title === 'string') {
    req.body.title = title.trim();
  }
  if (description !== undefined && typeof description === 'string') {
    req.body.description = description.trim();
  }
  if (priority !== undefined) {
    req.body.priority = String(priority).toLowerCase();
  }

  next();
};

// Validation for Task ID parameter
const validateTaskId = (req, res, next) => {
  const { id } = req.params;

  if (!id || (!mongoose.Types.ObjectId.isValid(id) && isNaN(Number(id)))) {
    return res.status(400).json({
      success: false,
      message: 'Invalid Task ID format',
      errors: [{ field: 'id', message: 'Task ID is not a valid format' }]
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateTask,
  validateTaskId
};
