const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validationMiddleware');

// POST /api/auth/register - Register new user
router.post('/register', validateRegister, register);

// POST /api/auth/login - Login user & receive JWT
router.post('/login', validateLogin, login);

// GET /api/auth/me - Get current user profile (Protected)
router.get('/me', authMiddleware, getMe);

module.exports = router;
