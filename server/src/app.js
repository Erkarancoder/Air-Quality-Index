const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const apiRouter = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

const app = express();

// Security Headers
app.use(helmet());

// CORS Configuration - Supports single or comma-separated origins in production
const configuredOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : ['http://localhost:3000'];

const allowedOrigins = [
  ...configuredOrigins,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile clients, curl, supertest, internal calls)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy: Origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

// Request Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Request Payload Body Parsers with safe size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Apply General Rate Limiter to API routes (skip in testing)
if (process.env.NODE_ENV !== 'test') {
  app.use('/api', generalLimiter);
}

// Mount REST API Routers
app.use('/api/v1', apiRouter);
app.use('/api', apiRouter); // Backward compatibility alias

// Root Informational Route
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'Urban Air Quality Assistant API',
    version: '1.0.0',
    documentation: '/api/v1/health',
    status: 'operational',
  });
});

// 404 Handler for undefined routes
app.use(notFoundHandler);

// Centralized Error Handling Middleware
app.use(errorHandler);

module.exports = app;
