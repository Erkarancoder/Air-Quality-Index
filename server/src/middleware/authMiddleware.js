const jwt = require('jsonwebtoken');
const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');
const { errorResponse } = require('../utils/responseHelper');

const JWT_SECRET = process.env.JWT_SECRET || 'air_quality_secret_jwt_key_2026_dev';

/**
 * Required Authentication Guard
 */
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse(
      res,
      ERROR_CODES.UNAUTHORIZED,
      'Authorization bearer token required to access this resource',
      [],
      HTTP_STATUS.UNAUTHORIZED
    );
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return errorResponse(
      res,
      ERROR_CODES.UNAUTHORIZED,
      'Invalid or expired authorization token',
      [err.message],
      HTTP_STATUS.UNAUTHORIZED
    );
  }
};

/**
 * Optional Authentication Guard (populates req.user if valid token present, allows guest otherwise)
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Ignore token failure for public routes
      req.user = null;
    }
  } else {
    req.user = null;
  }
  next();
};

module.exports = {
  requireAuth,
  optionalAuth,
};
