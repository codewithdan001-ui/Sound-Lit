/**
 * Auth Middleware
 * 
 * protect()  — verifies the JWT from the httpOnly cookie.
 *              Attaches decoded user (id, email, role) to req.user.
 *              Returns 401 if token is missing, invalid, or expired.
 * 
 * restrictTo(...roles) — checks req.user.role against allowed roles.
 *                        Returns 403 if the user's role is not permitted.
 * 
 * Used on: any protected route
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/response');
const logger = require('../utils/logger');

// Verify JWT and attach user to request
const protect = async (req, res, next) => {
  try {
    // Get token from httpOnly cookie
    const token = req.cookies.token;

    if (!token) {
      return sendError(res, 401, 'Not authenticated. Please log in.', 'NO_TOKEN');
    }

    // Verify the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request object for downstream handlers
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (error) {
    // Log the token failure
    logger.warn({
      event: 'token_validation_failure',
      reason: error.message
    });

    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Session expired. Please log in again.', 'TOKEN_EXPIRED');
    }
    return sendError(res, 401, 'Invalid token. Please log in again.', 'INVALID_TOKEN');
  }
};

// Check if the authenticated user has the required role
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        'You do not have permission to perform this action.',
        'FORBIDDEN'
      );
    }
    next();
  };
};

// Optional auth — attaches user if token present, continues either way
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return next();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
  } catch {
    // Invalid token — just continue without user
  }
  next();
};

module.exports = { protect, restrictTo, optionalAuth };
