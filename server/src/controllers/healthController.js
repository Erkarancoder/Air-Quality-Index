const HTTP_STATUS = require('../constants/httpStatus');
const { successResponse } = require('../utils/responseHelper');
const mongoose = require('mongoose');

const checkHealth = (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  // Detect configured AI LLM provider
  let aiProvider = 'Deterministic Grounded Environmental Reasoning Engine';
  if (process.env.GEMINI_API_KEY) {
    aiProvider = 'Google Gemini (gemini-1.5-flash)';
  } else if (process.env.OPENAI_API_KEY) {
    aiProvider = 'OpenAI (gpt-4o-mini)';
  } else if (process.env.GROQ_API_KEY) {
    aiProvider = 'Groq Cloud (llama-3.3-70b-versatile)';
  }

  const mem = process.memoryUsage();

  const healthData = {
    service: 'Urban Air Quality Assistant API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
      target: 'MongoDB Atlas (airc_pro)',
      readyState: mongoose.connection.readyState,
    },
    externalServices: {
      telemetryProvider: 'Open-Meteo Air Quality & Weather API (Live, 15m in-memory cache)',
      mlInferenceGateway: {
        configuredEndpoint: process.env.ML_SERVICE_URL || 'http://localhost:8000/api/v1/predict',
        circuitBreakerTimeoutMs: 5000,
        degradedFallback: 'MongoDB Historical Cache / Live Monitored Observation Banner',
      },
      aiAssistant: {
        activeProvider: aiProvider,
        fallbackStrategy: 'Deterministic Context-Grounded Atmospheric Engine (Zero-Failure)',
      },
    },
    systemMetrics: {
      memoryUsedMB: Math.round(mem.heapUsed / 1024 / 1024),
      memoryTotalMB: Math.round(mem.heapTotal / 1024 / 1024),
      rssMB: Math.round(mem.rss / 1024 / 1024),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
    },
  };

  return successResponse(res, healthData, {}, HTTP_STATUS.OK);
};

module.exports = {
  checkHealth,
};
