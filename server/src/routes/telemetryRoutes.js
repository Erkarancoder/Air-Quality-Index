const express = require('express');
const {
  getStations,
  getWeather,
  getAnalytics,
  sendChatMessage,
  getPredictions,
  getPredictionHistory,
} = require('../controllers/telemetryController');
const { currentAqiValidation, analyticsHistoryValidation } = require('../validators/aqiValidators');
const { chatMessageValidation } = require('../validators/chatValidators');
const validateRequest = require('../middleware/validateRequest');
const { chatLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Stations: GET /api/v1/stations
router.get('/stations', currentAqiValidation, validateRequest, getStations);

// Weather: GET /api/v1/weather/current
router.get('/weather/current', currentAqiValidation, validateRequest, getWeather);

// Analytics: GET /api/v1/analytics/history
router.get('/analytics/history', analyticsHistoryValidation, validateRequest, getAnalytics);

// Assistant: POST /api/v1/assistant/chat (rate-limited)
router.post('/assistant/chat', chatLimiter, chatMessageValidation, validateRequest, sendChatMessage);

// Predictions: GET /api/v1/predictions
router.get('/predictions', currentAqiValidation, validateRequest, getPredictions);

// Prediction History: GET /api/v1/predictions/history
router.get('/predictions/history', currentAqiValidation, validateRequest, getPredictionHistory);

module.exports = router;
