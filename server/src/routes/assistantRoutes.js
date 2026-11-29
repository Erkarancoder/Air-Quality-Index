const express = require('express');
const {
  chatMessage,
  createConversation,
  getConversations,
  getConversationHistory,
  deleteConversation,
} = require('../controllers/assistantController');
const { chatMessageValidation } = require('../validators/chatValidators');
const validateRequest = require('../middleware/validateRequest');
const { chatLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// POST /api/v1/assistant/chat (rate-limited, validated)
router.post('/chat', chatLimiter, chatMessageValidation, validateRequest, chatMessage);

// POST /api/v1/assistant/conversations (create new conversation)
router.post('/conversations', createConversation);

// GET /api/v1/assistant/conversations (list user/session conversations)
router.get('/conversations', getConversations);

// GET /api/v1/assistant/conversations/:id (load message history)
router.get('/conversations/:id', getConversationHistory);

// DELETE /api/v1/assistant/conversations/:id (delete conversation)
router.delete('/conversations/:id', deleteConversation);

module.exports = router;
