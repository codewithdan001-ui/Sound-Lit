/**
 * Auth Controller
 * 
 * Handles HTTP layer for authentication:
 * - POST /api/auth/signup  → signup
 * - POST /api/auth/login   → login
 * - POST /api/auth/logout  → logout
 * - GET  /api/auth/me      → get current user
 * 
 * Controllers parse the request, call the service, and send the response.
 * No business logic or DB queries here.
 */

const { signupUser, loginUser } = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/response');

// Cookie options — httpOnly prevents JS access (XSS protection)
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
};

/**
 * POST /api/auth/signup
 * Register a new user account
 */
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Basic field validation
    if (!name || !email || !password) {
      return sendError(res, 400, 'Name, email, and password are required.', 'MISSING_FIELDS');
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return sendError(res, 400, 'Please provide a valid email address.', 'INVALID_EMAIL');
    }

    // Password length check
    if (password.length < 8) {
      return sendError(res, 400, 'Password must be at least 8 characters.', 'PASSWORD_TOO_SHORT');
    }

    // Role validation
    const allowedRoles = ['user', 'artist'];
    if (role && !allowedRoles.includes(role)) {
      return sendError(res, 400, 'Role must be either user or artist.', 'INVALID_ROLE');
    }

    // Call the service to create the user
    const { token, user } = await signupUser({ name, email, password, role });

    // Set JWT as httpOnly cookie
    res.cookie('token', token, cookieOptions);

    sendSuccess(res, 201, 'Account created successfully!', { user });
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

/**
 * POST /api/auth/login
 * Log in with email and password
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.', 'MISSING_FIELDS');
    }

    const { token, user } = await loginUser({ email, password });

    // Set JWT as httpOnly cookie
    res.cookie('token', token, cookieOptions);

    sendSuccess(res, 200, 'Logged in successfully!', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clear the auth cookie to end the session
 */
const logout = (req, res) => {
  // Clear the cookie by setting it to expire immediately
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    expires: new Date(0) // Expire immediately
  });

  sendSuccess(res, 200, 'Logged out successfully.');
};

/**
 * GET /api/auth/me
 * Get the currently authenticated user's profile
 * Requires: protect middleware
 */
const getMe = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    sendSuccess(res, 200, 'User profile fetched.', { user: req.user });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, logout, getMe };
