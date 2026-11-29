const request = require('supertest');
const app = require('../src/app');

jest.setTimeout(20000);

describe('Phase 8 — End-to-End User Journeys (A through F)', () => {
  let createdConversationId;
  const testSessionId = 'e2e_ses_' + Date.now();

  // Journey A: Open app → select location → view AQI → inspect pollutants
  describe('Journey A: Open app → Select location → View AQI → Inspect pollutants', () => {
    it('should retrieve benchmark cities and specific city pollutants', async () => {
      // Step 1: Discover available cities
      const featuredRes = await request(app).get('/api/v1/aqi/featured');
      expect(featuredRes.statusCode).toBe(200);
      expect(featuredRes.body.success).toBe(true);
      expect(Array.isArray(featuredRes.body.data)).toBe(true);

      // Step 2: Select 'Delhi' and view live AQI
      const aqiRes = await request(app).get('/api/v1/aqi/current?city=Delhi');
      expect(aqiRes.statusCode).toBe(200);
      expect(aqiRes.body.success).toBe(true);
      expect(aqiRes.body.data.city).toBe('Delhi');
      expect(typeof aqiRes.body.data.aqi).toBe('number');
      expect(aqiRes.body.data).toHaveProperty('category');
      expect(aqiRes.body.data).toHaveProperty('dominantPollutant');

      // Step 3: Inspect individual criteria pollutants
      const pollutants = aqiRes.body.data.pollutants;
      expect(pollutants).toBeDefined();
      expect(pollutants).toHaveProperty('pm25');
      expect(pollutants).toHaveProperty('pm10');
      expect(pollutants).toHaveProperty('no2');
      expect(pollutants).toHaveProperty('so2');
      expect(pollutants).toHaveProperty('co');
      expect(pollutants.pm25.unit).toBe('µg/m³');
      expect(pollutants.co.unit).toBe('mg/m³');
    });
  });

  // Journey B: Open map → search location → select station → view details
  describe('Journey B: Open map → Search location → Select station → View details', () => {
    it('should return localized monitoring station nodes for map visualization', async () => {
      const stationsRes = await request(app).get('/api/v1/stations?city=Delhi');
      expect(stationsRes.statusCode).toBe(200);
      expect(stationsRes.body.success).toBe(true);
      expect(Array.isArray(stationsRes.body.data)).toBe(true);
      expect(stationsRes.body.data.length).toBeGreaterThanOrEqual(3);

      const targetStation = stationsRes.body.data[0];
      expect(targetStation).toHaveProperty('id');
      expect(targetStation).toHaveProperty('name');
      expect(targetStation).toHaveProperty('agency');
      expect(targetStation).toHaveProperty('coordinates');
      expect(typeof targetStation.coordinates.lat).toBe('number');
      expect(typeof targetStation.coordinates.lon).toBe('number');
      expect(typeof targetStation.aqi).toBe('number');
      expect(targetStation).toHaveProperty('statusKey');
    });
  });

  // Journey C: Open analytics → choose date range → inspect trends
  describe('Journey C: Open analytics → Choose date range → Inspect trends', () => {
    it('should return timeseries progression across 24h, 7d and 30d ranges', async () => {
      // 24 Hours
      const res24h = await request(app).get('/api/v1/analytics/history?city=Delhi&range=24h');
      expect(res24h.statusCode).toBe(200);
      expect(res24h.body.data.range).toBe('24h');
      expect(Array.isArray(res24h.body.data.timeline)).toBe(true);

      // 7 Days
      const res7d = await request(app).get('/api/v1/analytics/history?city=Delhi&range=7d');
      expect(res7d.statusCode).toBe(200);
      expect(res7d.body.data.range).toBe('7d');
      expect(res7d.body.data.summary).toHaveProperty('avgAqi');
      expect(res7d.body.data.summary).toHaveProperty('peakAqi');
      expect(res7d.body.data.summary).toHaveProperty('trendPercentage');
      expect(res7d.body.data.timeline.length).toBeGreaterThan(0);

      // 30 Days
      const res30d = await request(app).get('/api/v1/analytics/history?city=Delhi&range=30d');
      expect(res30d.statusCode).toBe(200);
      expect(res30d.body.data.range).toBe('30d');
      expect(Array.isArray(res30d.body.data.timeline)).toBe(true);
    });
  });

  // Journey D: Open AI Assistant → ask question → receive response → reload conversation
  describe('Journey D: Open AI Assistant → Ask question → Receive response → Reload conversation', () => {
    it('should create conversation session, provide grounded reply and maintain state', async () => {
      // Step 1: Initialize conversation
      const convRes = await request(app)
        .post('/api/v1/assistant/conversations')
        .send({
          activeCity: 'Delhi',
          title: 'Delhi Outdoor Exercise Inquiry',
          sessionId: testSessionId,
        });

      expect(convRes.statusCode).toBe(201);
      expect(convRes.body.success).toBe(true);
      expect(convRes.body.data).toHaveProperty('_id');
      createdConversationId = convRes.body.data._id;

      // Step 2: Ask natural language question
      const chatRes = await request(app)
        .post('/api/v1/assistant/chat')
        .send({
          message: 'What mask is recommended in Delhi today?',
          context: { city: 'Delhi' },
          conversationId: createdConversationId,
          sessionId: testSessionId,
        });

      expect(chatRes.statusCode).toBe(200);
      expect(chatRes.body.success).toBe(true);
      expect(chatRes.body.data).toHaveProperty('reply');
      expect(chatRes.body.data.reply).toContain('Delhi');
      expect(chatRes.body.data.contextGrounded.city).toBe('Delhi');

      // Step 3: List conversation sessions
      const listRes = await request(app)
        .get(`/api/v1/assistant/conversations?sessionId=${testSessionId}`);
      expect(listRes.statusCode).toBe(200);
      expect(Array.isArray(listRes.body.data)).toBe(true);
    });
  });

  // Journey E: Request prediction → receive ML response → inspect prediction history
  describe('Journey E: Request prediction → Receive ML response → Inspect prediction history', () => {
    it('should return decoupled ML forecast envelope and history', async () => {
      const predRes = await request(app).get('/api/v1/predictions?city=Delhi&horizon=48');
      expect(predRes.statusCode).toBe(200);
      expect(predRes.body.success).toBe(true);
      expect(predRes.body.data).toHaveProperty('serviceOnline');

      const histRes = await request(app).get('/api/v1/predictions/history?city=Delhi');
      expect(histRes.statusCode).toBe(200);
      expect(histRes.body.success).toBe(true);
      expect(Array.isArray(histRes.body.data)).toBe(true);
    });
  });

  // Journey F: Configure alert preferences → verify alert behavior where supported
  describe('Journey F: Configure alert preferences → Verify alert behavior', () => {
    it('should retrieve alerts and handle user preference management', async () => {
      // Step 1: Check existing alerts
      const alertsRes = await request(app).get('/api/v1/alerts');
      expect(alertsRes.statusCode).toBe(200);
      expect(alertsRes.body.success).toBe(true);
      expect(Array.isArray(alertsRes.body.data)).toBe(true);

      // Step 2: Check saved user locations
      const locRes = await request(app).get('/api/v1/locations');
      expect(locRes.statusCode).toBe(200);
      expect(locRes.body.success).toBe(true);
      expect(Array.isArray(locRes.body.data)).toBe(true);
    });
  });
});
