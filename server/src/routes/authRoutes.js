const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../validators/authValidators');
const validateRequest = require('../middleware/validateRequest');
const { authLimiter } = require('../middleware/rateLimiter');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/v1/auth/register
router.post('/register', authLimiter, registerValidation, validateRequest, register);

// POST /api/v1/auth/login
router.post('/login', authLimiter, loginValidation, validateRequest, login);

// GET /api/v1/auth/me (Protected Route)
router.get('/me', requireAuth, getMe);

module.exports = router;
