const aqiService = require('../services/aqiService');
const weatherService = require('../services/weatherService');
const assistantService = require('../services/assistantService');
const mlService = require('../services/mlService');
const { successResponse } = require('../utils/responseHelper');

// Stations Controller
const getStations = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const stations = await aqiService.getStations(city);
    return successResponse(res, stations);
  } catch (err) {
    next(err);
  }
};

// Weather Controller
const getWeather = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const weather = await weatherService.getWeather(city);
    return successResponse(res, weather);
  } catch (err) {
    next(err);
  }
};

// Analytics Controller
const getAnalytics = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const range = req.query.range || '7d';
    const analytics = await aqiService.getHistoricalAnalytics(city, range);
    return successResponse(res, analytics);
  } catch (err) {
    next(err);
  }
};

// AI Assistant Controller
const sendChatMessage = async (req, res, next) => {
  try {
    const { message, context, conversationId, sessionId } = req.body;
    const reply = await assistantService.processQuery(message, context || {}, {
      conversationId,
      sessionId,
      userId: req.user ? req.user._id : null,
    });
    return successResponse(res, reply);
  } catch (err) {
    next(err);
  }
};

// ML Predictions Controller
const getPredictions = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const horizon = req.query.horizon || 48;
    const predictions = await mlService.getPredictions(city, horizon);
    return successResponse(res, predictions);
  } catch (err) {
    next(err);
  }
};

const getPredictionHistory = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const limit = parseInt(req.query.limit, 10) || 10;
    const history = await mlService.getHistoricalPredictions(city, limit);
    return successResponse(res, history);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStations,
  getWeather,
  getAnalytics,
  sendChatMessage,
  getPredictions,
  getPredictionHistory,
};
