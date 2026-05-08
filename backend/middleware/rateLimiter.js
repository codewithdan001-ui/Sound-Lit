/**
 * Rate Limiter Middleware
 * 
 * Limits repeated requests to auth endpoints to prevent brute-force attacks.
 * authLimiter: max 10 requests per 15 minutes per IP on /auth routes
 */

const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Max 10 requests per window per IP
  message: {
    success: false,
    message: 'Too many attempts. Please try again in 15 minutes.',
    data: null,
    error: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { authLimiter };
