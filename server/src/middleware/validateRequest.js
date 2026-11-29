const { validationResult } = require('express-validator');
const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');
const { errorResponse } = require('../utils/responseHelper');

/**
 * Validates request schema and formats error feedback
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return errorResponse(
      res,
      ERROR_CODES.VALIDATION_ERROR,
      'Request input validation failed',
      formattedErrors,
      HTTP_STATUS.UNPROCESSABLE_ENTITY
    );
  }
  next();
};

module.exports = validateRequest;
