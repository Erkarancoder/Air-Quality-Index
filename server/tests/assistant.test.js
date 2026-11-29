const request = require('supertest');
const app = require('../src/app');

jest.setTimeout(15000);

describe('Phase 6 — AI Assistant & Conversation Endpoints', () => {
  let createdConversationId;
  const testSessionId = 'test_ses_' + Date.now();

  it('POST /api/v1/assistant/chat should return grounded health advice with live context', async () => {
    const res = await request(app)
      .post('/api/v1/assistant/chat')
      .send({
        message: 'Is it safe to exercise outdoors in Delhi today?',
        context: { city: 'Delhi' },
        sessionId: testSessionId,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('reply');
    expect(res.body.data).toHaveProperty('contextGrounded');
    expect(res.body.data.contextGrounded.city).toBe('Delhi');
    expect(res.body.data.meta).toHaveProperty('provider');
    expect(res.body.data.meta).toHaveProperty('disclaimer');
  });

  it('POST /api/v1/assistant/conversations should create a new conversation session', async () => {
    const res = await request(app)
      .post('/api/v1/assistant/conversations')
      .send({
        activeCity: 'Mumbai',
        title: 'Mumbai Air Inquiry',
        sessionId: testSessionId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('_id');
    expect(res.body.data.activeCity).toBe('Mumbai');
    createdConversationId = res.body.data._id;
  });

  it('GET /api/v1/assistant/conversations should list conversations for session', async () => {
    const res = await request(app)
      .get(`/api/v1/assistant/conversations?sessionId=${testSessionId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/v1/assistant/conversations/:id should return 404 for unknown conversation ID', async () => {
    const res = await request(app)
      .get('/api/v1/assistant/conversations/65f1234567890abcdef12345');

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/assistant/chat should reject empty message with 422', async () => {
    const res = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: '' });

    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/assistant/chat should reject message exceeding 1000 characters with 422', async () => {
    const longMessage = 'A'.repeat(1050);
    const res = await request(app)
      .post('/api/v1/assistant/chat')
      .send({ message: longMessage });

    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
