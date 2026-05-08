/**
 * Auth Routes
 * 
 * Maps HTTP methods + paths to controller functions.
 * No logic here — just routing.
 * 
 * Routes:
 * POST /api/auth/signup  — Register new user
 * POST /api/auth/login   — Login
 * POST /api/auth/logout  — Logout
 * GET  /api/auth/me      — Get current user (protected)
 */

const express = require('express');
const router = express.Router();
const { signup, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

// Apply rate limiting to signup and login to prevent brute-force
router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe); // Protected — requires valid JWT

module.exports = router;
