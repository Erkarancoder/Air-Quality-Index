const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');
const { errorResponse } = require('../utils/responseHelper');

/**
 * Centralized Application Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const errorCode = err.code || ERROR_CODES.INTERNAL_SERVER_ERROR;
  const message = err.message || 'An unexpected internal server error occurred';

  // Do not expose stack traces or internal secrets in production responses
  const details = process.env.NODE_ENV === 'development' ? err.stack : undefined;

  console.error(`[Error] [${req.method} ${req.originalUrl}] ${errorCode} (${statusCode}):`, err.message);

  return errorResponse(res, errorCode, message, details ? [details] : [], statusCode);
};

module.exports = errorHandler;
