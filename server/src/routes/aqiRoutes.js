const express = require('express');
const { getCurrentAqi, getFeaturedCities, getAqiScale, searchCities } = require('../controllers/aqiController');
const { getStations } = require('../controllers/telemetryController');
const { currentAqiValidation } = require('../validators/aqiValidators');
const validateRequest = require('../middleware/validateRequest');

const router = express.Router();

// GET /api/v1/aqi/search (autocomplete cities)
router.get('/search', searchCities);

// GET /api/v1/aqi/current
router.get('/current', currentAqiValidation, validateRequest, getCurrentAqi);

// GET /api/v1/aqi/featured
router.get('/featured', getFeaturedCities);

// GET /api/v1/aqi/scale
router.get('/scale', getAqiScale);

// GET /api/v1/aqi/stations (alias to /api/v1/stations)
router.get('/stations', currentAqiValidation, validateRequest, getStations);

module.exports = router;
