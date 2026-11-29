const rateLimit = require('express-rate-limit');
const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');
const { errorResponse } = require('../utils/responseHelper');

/**
 * General API Rate Limiter: 150 requests per 15 minutes per IP
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      ERROR_CODES.RATE_LIMIT_EXCEEDED,
      'Too many requests from this IP. Please try again after 15 minutes.',
      [],
      HTTP_STATUS.TOO_MANY_REQUESTS
    );
  },
});

/**
 * Authentication Rate Limiter: 10 attempts per 15 minutes
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      ERROR_CODES.RATE_LIMIT_EXCEEDED,
      'Too many authentication attempts. Please try again in 15 minutes.',
      [],
      HTTP_STATUS.TOO_MANY_REQUESTS
    );
  },
});

/**
 * AI Chat Rate Limiter: 20 queries per minute
 */
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(
      res,
      ERROR_CODES.RATE_LIMIT_EXCEEDED,
      'AI assistant rate limit reached. Please wait 1 minute before submitting additional questions.',
      [],
      HTTP_STATUS.TOO_MANY_REQUESTS
    );
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  chatLimiter,
};
