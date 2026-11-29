const { body } = require('express-validator');

const chatMessageValidation = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Query message is required')
    .isLength({ min: 2, max: 1000 })
    .withMessage('Message must be between 2 and 1000 characters'),
  body('context')
    .optional()
    .isObject()
    .withMessage('Context must be a valid JSON object'),
];

module.exports = {
  chatMessageValidation,
};
