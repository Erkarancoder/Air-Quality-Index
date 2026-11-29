const mongoose = require('mongoose');
const openMeteoService = require('./openMeteoService');
const dbService = require('./dbService');
const { getAqiCategory, AQI_SCALE } = require('../constants/aqiScale');

/**
 * Core Environmental Data Service with Real Open-Meteo Integration & MongoDB Persistence
 */
class AqiService {
  /**
   * Get Current AQI with normalized criteria pollutants, category and provenance
   */
  async getCurrentAqi(cityName = 'Delhi') {
    const data = await openMeteoService.fetchAirQuality(cityName);

    // Asynchronously persist to MongoDB if database is connected
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      dbService.saveAqiRecord(data).catch(err => {
        console.warn(`[AqiService] Background MongoDB persistence warning: ${err.message}`);
      });
    }

    return data;
  }

  /**
   * Get Benchmark Featured Cities with Real Live AQI
   */
  async getFeaturedCities() {
    const featuredNames = ['Delhi', 'Mumbai', 'Nairobi', 'Kampala'];
    return Promise.all(
      featuredNames.map(city => this.getCurrentAqi(city))
    );
  }

  /**
   * Get Physical/Spatial Monitoring Stations for a Region
   */
  async getStations(cityName = 'Delhi') {
    return await openMeteoService.fetchStations(cityName);
  }

  /**
   * Search and autocomplete cities with coordinates
   */
  async searchCities(query = '') {
    return await openMeteoService.searchCities(query);
  }

  /**
   * Get Historical Time-Series Analytics
   */
  async getHistoricalAnalytics(cityName = 'Delhi', range = '7d') {
    return await openMeteoService.fetchHistoricalAnalytics(cityName, range);
  }
}

module.exports = new AqiService();
