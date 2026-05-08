/**
 * User Controller
 *
 * Admin-only user management endpoints:
 * GET    /api/users          → getAllUsers
 * PATCH  /api/users/:id/role → changeRole
 * DELETE /api/users/:id      → deleteUser
 */

const { getAllUsers, changeUserRole, deleteUser, getRecentlyPlayed } = require('../services/userService');
const { sendSuccess, sendError } = require('../utils/response');

const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    sendSuccess(res, 200, 'Users fetched successfully.', { users });
  } catch (error) {
    next(error);
  }
};

const changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!role) return sendError(res, 400, 'Role is required.', 'MISSING_ROLE');
    const user = await changeUserRole(req.params.id, role);
    sendSuccess(res, 200, 'User role updated.', { user });
  } catch (error) {
    next(error);
  }
};

const removeUser = async (req, res, next) => {
  try {
    const result = await deleteUser(req.params.id);
    sendSuccess(res, 200, result.message);
  } catch (error) {
    next(error);
  }
};

const getRecentlyPlayedHandler = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const tracks = await getRecentlyPlayed(req.user.id, limit);
    sendSuccess(res, 200, 'Recently played fetched.', { tracks });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, changeRole, removeUser, getRecentlyPlayedHandler };
