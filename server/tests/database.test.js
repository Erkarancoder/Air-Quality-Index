const mongoose = require('mongoose');
const {
  User,
  AQIRecord,
  MonitoringStation,
  WeatherRecord,
  Alert,
  PredictionRecord,
} = require('../src/models');

describe('Phase 4: MongoDB Schema Validation & Data Integrity Suite', () => {
  describe('User Model Validation', () => {
    it('should validate a properly structured User document', () => {
      const validUser = new User({
        name: 'Karan Sharma',
        email: 'karan@example.com',
        passwordHash: '$2a$10$e8w3u1kX19sZ90184j.0uee10k3kd.fakehash',
        role: 'user',
        defaultCity: 'Delhi',
      });

      const err = validUser.validateSync();
      expect(err).toBeUndefined();
    });

    it('should reject invalid email formatting', () => {
      const invalidUser = new User({
        name: 'Karan',
        email: 'not-a-valid-email',
        passwordHash: 'dummy',
      });

      const err = invalidUser.validateSync();
      expect(err.errors.email).toBeDefined();
    });

    it('should reject missing required name and passwordHash', () => {
      const incompleteUser = new User({ email: 'test@example.com' });
      const err = incompleteUser.validateSync();

      expect(err.errors.name).toBeDefined();
      expect(err.errors.passwordHash).toBeDefined();
    });
  });

  describe('AQIRecord Model Validation (Null Coercion Rule)', () => {
    it('should validate an AQIRecord and verify unmonitored pollutants remain null', () => {
      const record = new AQIRecord({
        city: 'Delhi',
        location: {
          type: 'Point',
          coordinates: [77.2090, 28.6139], // [lon, lat]
        },
        aqi: 284,
        category: 'Very Unhealthy',
        dominantPollutant: 'PM2.5',
        source: 'Central Pollution Control Board',
        measuredAt: new Date(),
        pollutants: {
          pm25: { value: 234.2, unit: 'µg/m³', subIndex: 284 },
          o3: { value: null, unit: 'µg/m³' }, // Unmonitored sensor
        },
      });

      const err = record.validateSync();
      expect(err).toBeUndefined();

      // Crucial architectural rule: Missing sensor values MUST remain null, NEVER 0.0
      expect(record.pollutants.o3.value).toBeNull();
      expect(record.pollutants.pm25.value).toBe(234.2);
    });

    it('should reject negative AQI scores', () => {
      const negativeRecord = new AQIRecord({
        city: 'Delhi',
        location: { type: 'Point', coordinates: [77.2, 28.6] },
        aqi: -15, // Illegal
        category: 'Good',
        dominantPollutant: 'PM2.5',
        source: 'Test Source',
        measuredAt: new Date(),
      });

      const err = negativeRecord.validateSync();
      expect(err.errors.aqi).toBeDefined();
    });

    it('should reject unapproved AQI categories', () => {
      const invalidCatRecord = new AQIRecord({
        city: 'Delhi',
        location: { type: 'Point', coordinates: [77.2, 28.6] },
        aqi: 120,
        category: 'Somewhat Polluted', // Invalid enum
        dominantPollutant: 'PM2.5',
        source: 'Test Source',
        measuredAt: new Date(),
      });

      const err = invalidCatRecord.validateSync();
      expect(err.errors.category).toBeDefined();
    });
  });

  describe('MonitoringStation Model Validation', () => {
    it('should validate a MonitoringStation with GeoJSON Point coordinates', () => {
      const station = new MonitoringStation({
        stationId: 'IN-DEL-001',
        name: 'Anand Vihar, Delhi',
        city: 'Delhi',
        agency: 'DPCC',
        location: {
          type: 'Point',
          coordinates: [77.3152, 28.6508],
        },
      });

      const err = station.validateSync();
      expect(err).toBeUndefined();
      expect(station.active).toBe(true);
    });

    it('should require stationId and operating agency', () => {
      const badStation = new MonitoringStation({
        name: 'Incomplete Station',
        city: 'Delhi',
      });

      const err = badStation.validateSync();
      expect(err.errors.stationId).toBeDefined();
      expect(err.errors.agency).toBeDefined();
    });
  });

  describe('WeatherRecord Model Validation', () => {
    it('should validate weather conditions and reject relative humidity over 100%', () => {
      const invalidWeather = new WeatherRecord({
        city: 'Delhi',
        temperature: 24.5,
        humidity: 125, // Illegal > 100%
        windSpeed: 5.2,
        windDirection: 'NW',
        observedAt: new Date(),
      });

      const err = invalidWeather.validateSync();
      expect(err.errors.humidity).toBeDefined();
    });

    it('should accept valid meteorological parameters', () => {
      const validWeather = new WeatherRecord({
        city: 'Delhi',
        temperature: 21.4,
        humidity: 72,
        windSpeed: 4.8,
        windDirection: 'NW',
        condition: 'Dense Haze',
        observedAt: new Date(),
      });

      const err = validWeather.validateSync();
      expect(err).toBeUndefined();
      expect(validWeather.stagnationIndex).toBe('Moderate');
    });
  });

  describe('Alert Model Validation', () => {
    it('should reject unapproved severity values', () => {
      const badAlert = new Alert({
        city: 'Delhi',
        severity: 'apocalyptic', // Illegal enum
        title: 'High Smoke Alert',
        message: 'Smoke detected',
      });

      const err = badAlert.validateSync();
      expect(err.errors.severity).toBeDefined();
    });

    it('should validate approved severity tiers: info, warning, critical', () => {
      const validAlert = new Alert({
        city: 'Delhi',
        severity: 'critical',
        title: 'PM2.5 Threshold Exceeded',
        message: 'Station Anand Vihar measured > 200 µg/m³',
        aqiValue: 284,
      });

      const err = validAlert.validateSync();
      expect(err).toBeUndefined();
      expect(validAlert.isRead).toBe(false);
    });
  });

  describe('PredictionRecord Model Validation', () => {
    it('should validate an ML prediction curve complying with contract', () => {
      const prediction = new PredictionRecord({
        city: 'Delhi',
        modelVersion: 'aqi-lstm-v2.1',
        generatedAt: new Date(),
        forecastHorizon: '48 Hours',
        confidenceScore: 0.88,
        forecasts: [
          {
            targetTime: 'In 3 Hours',
            predictedAqi: 275,
            predictedCategory: 'Very Unhealthy',
            lowerBound: 260,
            upperBound: 290,
          },
        ],
      });

      const err = prediction.validateSync();
      expect(err).toBeUndefined();
    });

    it('should reject a prediction payload without forecast intervals', () => {
      const emptyPrediction = new PredictionRecord({
        city: 'Delhi',
        modelVersion: 'aqi-lstm-v2.1',
        generatedAt: new Date(),
        forecasts: [], // Empty array violates validator
      });

      const err = emptyPrediction.validateSync();
      expect(err.errors.forecasts).toBeDefined();
    });
  });
});
