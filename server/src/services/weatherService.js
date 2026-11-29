const mongoose = require('mongoose');
const openMeteoService = require('./openMeteoService');
const dbService = require('./dbService');

/**
 * Meteorological Telemetry Service with Real Open-Meteo Integration & MongoDB Persistence
 */
class WeatherService {
  /**
   * Get Current Weather Telemetry for a City
   */
  async getWeather(cityName = 'Delhi') {
    const data = await openMeteoService.fetchWeather(cityName);

    // Asynchronously persist to MongoDB if database is connected
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      dbService.saveWeatherRecord(data).catch(err => {
        console.warn(`[WeatherService] Background MongoDB persistence warning: ${err.message}`);
      });
    }

    return data;
  }
}

module.exports = new WeatherService();
