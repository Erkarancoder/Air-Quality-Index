const HTTP_STATUS = require('../constants/httpStatus');

/**
 * Standard Success Response Envelope
 */
const successResponse = (res, data, meta = {}, statusCode = HTTP_STATUS.OK) => {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta,
    },
  });
};

/**
 * Standard Error Response Envelope
 */
const errorResponse = (res, code, message, details = [], statusCode = HTTP_STATUS.BAD_REQUEST) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: Array.isArray(details) ? details : [details],
      timestamp: new Date().toISOString(),
    },
  });
};

module.exports = {
  successResponse,
  errorResponse,
};
