const express = require('express');

const healthRoutes = require('./healthRoutes');
const aqiRoutes = require('./aqiRoutes');
const telemetryRoutes = require('./telemetryRoutes');
const assistantRoutes = require('./assistantRoutes');
const userRoutes = require('./userRoutes');
const authRoutes = require('./authRoutes');

const router = express.Router();

// Mount API modules under /api/v1/...
router.use('/health', healthRoutes);
router.use('/aqi', aqiRoutes);
router.use('/assistant', assistantRoutes);
router.use('/', telemetryRoutes); // /stations, /weather/current, /analytics/history, /predictions
router.use('/', userRoutes);      // /locations, /alerts, /preferences
router.use('/auth', authRoutes);  // /auth/register, /auth/login, /auth/me

module.exports = router;
