/**
 * User Routes
 *
 * GET    /api/users/me/recently-played — Get current user's recently played
 * GET    /api/users                    — List all users (admin)
 * PATCH  /api/users/:id/role           — Change user role (admin)
 * DELETE /api/users/:id                — Delete user (admin)
 */

const express = require('express');
const router = express.Router();
const { getUsers, changeRole, removeUser, getRecentlyPlayedHandler } = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Recently played — any authenticated user
router.get('/me/recently-played', protect, getRecentlyPlayedHandler);

// Admin-only routes
router.get('/', protect, restrictTo('admin'), getUsers);
router.patch('/:id/role', protect, restrictTo('admin'), changeRole);
router.delete('/:id', protect, restrictTo('admin'), removeUser);

module.exports = router;
