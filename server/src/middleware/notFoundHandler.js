const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');
const { errorResponse } = require('../utils/responseHelper');

/**
 * 404 Handler for Unmatched API Endpoints
 */
const notFoundHandler = (req, res) => {
  return errorResponse(
    res,
    ERROR_CODES.NOT_FOUND,
    `Route ${req.method} ${req.originalUrl} not found on this server`,
    [],
    HTTP_STATUS.NOT_FOUND
  );
};

module.exports = notFoundHandler;
