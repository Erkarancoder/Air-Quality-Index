const request = require('supertest');
const app = require('../src/app');

jest.setTimeout(15000);

describe('Telemetry & Analytics Endpoints', () => {
  it('GET /api/v1/stations should return physical monitoring stations', async () => {
    const res = await request(app).get('/api/v1/stations?city=Delhi');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0]).toHaveProperty('coordinates');
    expect(res.body.data[0]).toHaveProperty('agency');
  });

  it('GET /api/v1/weather/current should return meteorological context', async () => {
    const res = await request(app).get('/api/v1/weather/current?city=Delhi');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('temperature');
    expect(res.body.data).toHaveProperty('windSpeed');
    expect(res.body.data).toHaveProperty('stagnationIndex');
  });

  it('GET /api/v1/analytics/history should return timeseries progression', async () => {
    const res = await request(app).get('/api/v1/analytics/history?city=Delhi&range=7d');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('timeline');
    expect(res.body.data.summary).toHaveProperty('avgAqi');
  });

  it('GET /api/v1/predictions should return decoupled ML forecast data', async () => {
    const res = await request(app).get('/api/v1/predictions?city=Delhi');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('serviceOnline');
  });
});
