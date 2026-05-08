/**
 * Standardized API Response Formatter
 * 
 * All API responses follow this structure:
 * {
 *   success: boolean,
 *   message: string,
 *   data: object | null,
 *   error: string | null
 * }
 */

const sendSuccess = (res, statusCode, message, data = null) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    error: null
  });
};

const sendError = (res, statusCode, message, error = null) => {
  res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error
  });
};

module.exports = { sendSuccess, sendError };
