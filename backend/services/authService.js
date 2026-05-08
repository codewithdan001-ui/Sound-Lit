/**
 * Auth Service — Business Logic
 * 
 * Handles all authentication logic:
 * - signupUser: validates input, hashes password, creates user, returns JWT
 * - loginUser: validates credentials, compares password, returns JWT
 * 
 * This layer does NOT touch Express req/res — that's the controller's job.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Generate a signed JWT token for a user
 * @param {object} user - User document from MongoDB
 * @returns {string} Signed JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' } // Token expires in 7 days
  );
};

/**
 * Register a new user
 * @param {object} data - { name, email, password, role }
 * @returns {object} { user, token }
 */
const signupUser = async ({ name, email, password, role }) => {
  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error('An account with this email already exists.');
    error.statusCode = 409;
    error.code = 'EMAIL_EXISTS';
    throw error;
  }

  // Hash the password before saving (salt rounds = 12)
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create the user in MongoDB
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || 'user'
  });

  // Log the signup event
  logger.info({ event: 'signup', userId: user._id, role: user.role });

  const token = generateToken(user);

  // Return public profile (never return password)
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  };
};

/**
 * Log in an existing user
 * @param {object} data - { email, password }
 * @returns {object} { user, token }
 */
const loginUser = async ({ email, password }) => {
  // Find user by email — explicitly select password (it's hidden by default)
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    // Log failed attempt (do NOT reveal which field was wrong)
    logger.warn({ event: 'failed_login', email });
    const error = new Error('Invalid credentials.');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // Compare submitted password with stored hash
  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    logger.warn({ event: 'failed_login', email });
    const error = new Error('Invalid credentials.');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // Log successful login
  logger.info({ event: 'login', userId: user._id, role: user.role });

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  };
};

module.exports = { signupUser, loginUser };
