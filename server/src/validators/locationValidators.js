const { body } = require('express-validator');

const addLocationValidation = [
  body('city')
    .trim()
    .notEmpty()
    .withMessage('City name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('City name must be between 2 and 80 characters'),
  body('country')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Country must not exceed 60 characters'),
];

module.exports = {
  addLocationValidation,
};
