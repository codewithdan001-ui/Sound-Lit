/**
 * Global Error Handler Middleware
 * 
 * Catches any unhandled errors thrown in route handlers or services.
 * Returns a standardized error response without exposing stack traces.
 * 
 * Must be the LAST middleware registered in server.js
 */

const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Log the full error server-side
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Something went wrong. Please try again.' : err.message,
    data: null,
    error: err.code || 'SERVER_ERROR'
  });
};

module.exports = { errorHandler };
