const request = require('supertest');
const app = require('../src/app');
const mlService = require('../src/services/mlService');

jest.setTimeout(15000);

describe('Phase 7 — Dedicated ML Microservice Integration Contract', () => {
  describe('Input Validation Boundaries', () => {
    it('should validate and sanitize valid city and horizon', () => {
      const validated = mlService.validateInput('Delhi', 48);
      expect(validated.city).toBe('Delhi');
      expect(validated.horizonHours).toBe(48);
    });

    it('should reject invalid or short city names with validation error', () => {
      expect(() => mlService.validateInput('', 48)).toThrow('Valid city name');
      expect(() => mlService.validateInput('A', 48)).toThrow('Valid city name');
    });

    it('should reject unsupported horizon values', () => {
      expect(() => mlService.validateInput('Delhi', 12)).toThrow('Invalid horizonHours: 12');
      expect(() => mlService.validateInput('Delhi', 96)).toThrow('Invalid horizonHours: 96');
    });
  });

  describe('Contract Response Normalization & Validation', () => {
    it('should normalize a contract-compliant response from teammate ML model', () => {
      const mockMlPayload = {
        success: true,
        modelVersion: 'aqi-lstm-v2.1',
        generatedAt: '2026-11-25T08:00:00.000Z',
        forecastHorizonHours: 48,
        confidenceScore: 0.88,
        forecast: [
          {
            targetTime: 'In 3 Hours',
            targetTimestamp: '2026-11-25T11:00:00.000Z',
            predictedAqi: 175,
            predictedCategory: 'Unhealthy',
            confidenceLower: 160,
            confidenceUpper: 190,
            primaryDriver: 'pm25',
          },
          {
            targetTime: 'In 6 Hours',
            targetTimestamp: '2026-11-25T14:00:00.000Z',
            predictedAqi: 162,
            predictedCategory: 'Unhealthy',
            confidenceLower: 148,
            confidenceUpper: 178,
            primaryDriver: 'pm25',
          },
        ],
      };

      const normalized = mlService._validateAndNormalizeResponse('Delhi', mockMlPayload, 120);

      expect(normalized.success).toBe(true);
      expect(normalized.serviceOnline).toBe(true);
      expect(normalized.city).toBe('Delhi');
      expect(normalized.modelVersion).toBe('aqi-lstm-v2.1');
      expect(normalized.confidenceScore).toBe(0.88);
      expect(normalized.forecasts.length).toBe(2);
      expect(normalized.forecasts[0].aqi).toBe(175);
      expect(normalized.forecasts[0].statusKey).toBe('unhealthy');
      expect(normalized.forecasts[0].lower).toBe(160);
      expect(normalized.forecasts[0].upper).toBe(190);
    });

    it('should reject malformed or non-array forecast payloads', () => {
      expect(() => {
        mlService._validateAndNormalizeResponse('Delhi', { success: true }, 50);
      }).toThrow('does not contain a valid forecast array');

      expect(() => {
        mlService._validateAndNormalizeResponse('Delhi', null, 50);
      }).toThrow('invalid or non-object response');
    });
  });

  describe('Fault Isolation & Service-Unavailable Behavior', () => {
    it('should gracefully degrade when remote ML endpoint is unreachable without fabricating numbers', async () => {
      // Intentionally point to an unreachable local port
      const originalEndpoint = mlService.mlEndpoint;
      mlService.mlEndpoint = 'http://127.0.0.1:59999/unreachable';

      const result = await mlService.getPredictions('Delhi', 48);

      // Restore
      mlService.mlEndpoint = originalEndpoint;

      expect(result).toBeDefined();
      expect(result.serviceOnline).toBe(false);
      // When offline and no DB cache, predictionsAvailable must be false or flagged stale
      if (result.isStale) {
        expect(result.staleReason).toBeDefined();
      } else {
        expect(result.predictionsAvailable).toBe(false);
        expect(result.message).toContain('offline or unreachable');
      }
    });
  });

  describe('Express REST API Endpoints', () => {
    it('GET /api/v1/predictions should return prediction envelope', async () => {
      const res = await request(app).get('/api/v1/predictions?city=Delhi&horizon=48');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data).toHaveProperty('serviceOnline');
    });

    it('GET /api/v1/predictions/history should return array of archived records', async () => {
      const res = await request(app).get('/api/v1/predictions/history?city=Delhi');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
