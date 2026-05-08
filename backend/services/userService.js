/**
 * User Service — Business Logic
 *
 * Admin-only operations on users:
 * - getAllUsers: list all registered users
 * - changeUserRole: update a user's role
 * - deleteUser: remove a user account
 */

const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Get all users (admin only)
 * Never returns passwords
 */
const getAllUsers = async () => {
  return User.find().select('-password').sort({ createdAt: -1 });
};

/**
 * Change a user's role (admin only)
 * @param {string} userId
 * @param {string} role - 'user' | 'artist' | 'admin'
 */
const changeUserRole = async (userId, role) => {
  const allowedRoles = ['user', 'artist', 'admin'];
  if (!allowedRoles.includes(role)) {
    const error = new Error('Invalid role. Must be user, artist, or admin.');
    error.statusCode = 400;
    error.code = 'INVALID_ROLE';
    throw error;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { new: true }
  ).select('-password');

  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  logger.info({ event: 'role_changed', userId, newRole: role });
  return user;
};

/**
 * Delete a user account (admin only)
 * @param {string} userId
 */
const deleteUser = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }
  logger.info({ event: 'user_deleted', userId });
  return { message: 'User deleted successfully.' };
};

module.exports = { getAllUsers, changeUserRole, deleteUser };

/**
 * Record a track play in the user's recently played list
 * Keeps only the last 20, removes duplicates, newest first
 * @param {string} userId
 * @param {string} trackId
 */
const recordRecentlyPlayed = async (userId, trackId) => {
  const user = await User.findById(userId);
  if (!user) return;

  // Remove existing entry for this track (avoid duplicates)
  user.recentlyPlayed = user.recentlyPlayed.filter(
    entry => entry.track.toString() !== trackId
  );

  // Add to front
  user.recentlyPlayed.unshift({ track: trackId, playedAt: new Date() });

  // Keep only last 20
  if (user.recentlyPlayed.length > 20) {
    user.recentlyPlayed = user.recentlyPlayed.slice(0, 20);
  }

  await user.save();
};

/**
 * Get a user's recently played tracks (populated)
 * @param {string} userId
 * @param {number} limit
 */
const getRecentlyPlayed = async (userId, limit = 10) => {
  const user = await User.findById(userId)
    .populate({
      path: 'recentlyPlayed.track',
      populate: { path: 'artist', select: 'name' },
      match: { status: 'approved' }
    })
    .select('recentlyPlayed');

  if (!user) return [];

  // Filter out nulls (deleted/unapproved tracks) and apply limit
  return user.recentlyPlayed
    .filter(entry => entry.track != null)
    .slice(0, limit)
    .map(entry => ({ ...entry.track.toObject(), playedAt: entry.playedAt }));
};

module.exports = { getAllUsers, changeUserRole, deleteUser, recordRecentlyPlayed, getRecentlyPlayed };
