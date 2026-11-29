const {
  AQIRecord,
  WeatherRecord,
  PredictionRecord,
  MonitoringStation,
  Alert,
  UserPreference,
  User,
  Conversation,
  Message,
} = require('../models');

/**
 * High-Level MongoDB Persistence & Aggregation Service
 */
class DbService {
  /**
   * Save a verified AQI observation snapshot with deduplication
   */
  async saveAqiRecord(data) {
    if (!data || !data.city || !data.measuredAt) return null;
    const existing = await AQIRecord.findOne({
      city: new RegExp(`^${data.city}$`, 'i'),
      measuredAt: new Date(data.measuredAt),
    });
    if (existing) return existing;

    const record = new AQIRecord({
      city: data.city,
      country: data.country || 'India',
      location: {
        type: 'Point',
        coordinates: [data.coordinates?.lon || 0, data.coordinates?.lat || 0],
      },
      stationId: data.station?.id || null,
      stationName: data.station?.name || null,
      aqi: data.aqi,
      category: data.category,
      dominantPollutant: data.dominantPollutant || 'PM2.5',
      pollutants: data.pollutants || {},
      source: data.meta?.source || 'Open-Meteo / CAMS',
      measuredAt: new Date(data.meta?.measuredAt || Date.now()),
      retrievedAt: new Date(),
      isStale: !!data.meta?.isStale,
    });
    return await record.save();
  }

  /**
   * Save a verified Weather observation snapshot with deduplication
   */
  async saveWeatherRecord(data) {
    if (!data || !data.city || !data.meta?.observedAt) return null;
    const existing = await WeatherRecord.findOne({
      city: new RegExp(`^${data.city}$`, 'i'),
      observedAt: new Date(data.meta.observedAt),
    });
    if (existing) return existing;

    const record = new WeatherRecord({
      city: data.city,
      location: {
        type: 'Point',
        coordinates: [data.coordinates?.lon || 0, data.coordinates?.lat || 0],
      },
      temperature: data.temperature,
      temperatureUnit: data.temperatureUnit || '°C',
      humidity: data.humidity,
      pressure: data.pressure,
      windSpeed: data.windSpeed,
      windDirection: data.windDirection,
      windDegrees: data.windDegrees,
      condition: data.condition,
      stagnationIndex: data.stagnationIndex || 'Moderate',
      source: data.meta?.source || 'Open-Meteo',
      observedAt: new Date(data.meta?.observedAt || Date.now()),
      retrievedAt: new Date(),
    });
    return await record.save();
  }

  /**
   * Get latest recorded observation for a city
   */
  async getLatestAqi(city) {
    return await AQIRecord.findOne({ city: new RegExp(`^${city}$`, 'i') })
      .sort({ measuredAt: -1 })
      .lean();
  }

  /**
   * Get latest recorded weather observation for a city
   */
  async getLatestWeather(city) {
    return await WeatherRecord.findOne({ city: new RegExp(`^${city}$`, 'i') })
      .sort({ observedAt: -1 })
      .lean();
  }

  /**
   * Get historical time-series records within time range
   */
  async getHistoricalAqi(city, sinceDate) {
    return await AQIRecord.find({
      city: new RegExp(`^${city}$`, 'i'),
      measuredAt: { $gte: sinceDate },
    })
      .sort({ measuredAt: 1 })
      .lean();
  }

  /**
   * Save ML Prediction Forecast Payload
   */
  async savePredictionRecord(data) {
    const record = new PredictionRecord(data);
    return await record.save();
  }

  /**
   * Get latest active ML forecast for a city
   */
  async getLatestPrediction(city) {
    return await PredictionRecord.findOne({ city: new RegExp(`^${city}$`, 'i') })
      .sort({ generatedAt: -1 })
      .lean();
  }

  /**
   * Query stations within radial proximity using 2dsphere index
   */
  async getStationsNear(longitude, latitude, maxDistanceMeters = 50000) {
    return await MonitoringStation.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistanceMeters,
        },
      },
      active: true,
    }).lean();
  }

  /**
   * Create an alert
   */
  async createAlert(data) {
    const alert = new Alert(data);
    return await alert.save();
  }

  /**
   * Get user alerts
   */
  async getUserAlerts(userId) {
    const query = userId ? { userId } : { userId: null };
    return await Alert.find(query).sort({ createdAt: -1 }).lean();
  }

  /**
   * Upsert user preference
   */
  async upsertPreferences(userId, prefs) {
    return await UserPreference.findOneAndUpdate(
      { userId },
      { $set: prefs },
      { new: true, upsert: true, runValidators: true }
    );
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId) {
    return await UserPreference.findOne({ userId }).lean();
  }
}

module.exports = new DbService();
