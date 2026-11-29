const { query } = require('express-validator');

const currentAqiValidation = [
  query('city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('City name must be between 2 and 80 characters'),
  query('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid float between -90 and 90'),
  query('lon')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid float between -180 and 180'),
];

const analyticsHistoryValidation = [
  query('city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('City name must be between 2 and 80 characters'),
  query('range')
    .optional()
    .isIn(['24h', '7d', '30d'])
    .withMessage('Range must be one of: 24h, 7d, 30d'),
];

module.exports = {
  currentAqiValidation,
  analyticsHistoryValidation,
};
