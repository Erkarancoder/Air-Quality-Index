const aqiService = require('../services/aqiService');
const { successResponse } = require('../utils/responseHelper');
const { AQI_SCALE } = require('../constants/aqiScale');

const getCurrentAqi = async (req, res, next) => {
  try {
    const city = req.query.city || 'Delhi';
    const data = await aqiService.getCurrentAqi(city);
    return successResponse(res, data);
  } catch (err) {
    next(err);
  }
};

const getFeaturedCities = async (req, res, next) => {
  try {
    const data = await aqiService.getFeaturedCities();
    return successResponse(res, data);
  } catch (err) {
    next(err);
  }
};

const getAqiScale = (req, res) => {
  return successResponse(res, AQI_SCALE);
};

const searchCities = async (req, res, next) => {
  try {
    const q = req.query.q || req.query.query || '';
    const results = await aqiService.searchCities(q);
    return successResponse(res, results);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCurrentAqi,
  getFeaturedCities,
  getAqiScale,
  searchCities,
};
