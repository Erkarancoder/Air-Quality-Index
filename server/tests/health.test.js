const request = require('supertest');
const app = require('../src/app');

describe('Health & Informational Endpoints', () => {
  it('GET /api/v1/health should return 200 with service health telemetry', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('Urban Air Quality Assistant API');
    expect(res.body.data.status).toBe('healthy');
    expect(res.body.data).toHaveProperty('uptimeSeconds');
    expect(res.body.data).toHaveProperty('database');
  });

  it('GET / should return 200 with operational API metadata', async () => {
    const res = await request(app).get('/');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('operational');
    expect(res.body.version).toBe('1.0.0');
  });
});
