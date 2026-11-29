const request = require('supertest');
const app = require('../src/app');

jest.setTimeout(15000);

describe('AQI & Environmental Endpoints', () => {
  it('GET /api/v1/aqi/current should return default city AQI telemetry', async () => {
    const res = await request(app).get('/api/v1/aqi/current?city=Delhi');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.city).toBe('Delhi');
    expect(res.body.data).toHaveProperty('aqi');
    expect(res.body.data).toHaveProperty('pollutants');
    expect(res.body.data.pollutants).toHaveProperty('pm25');
    expect(res.body.data.meta).toHaveProperty('source');
  });

  it('GET /api/v1/aqi/featured should return list of benchmark cities', async () => {
    const res = await request(app).get('/api/v1/aqi/featured');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(3);
  });

  it('GET /api/v1/aqi/scale should return complete EPA classification tiers', async () => {
    const res = await request(app).get('/api/v1/aqi/scale');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.some(tier => tier.category === 'Hazardous')).toBe(true);
  });
});
