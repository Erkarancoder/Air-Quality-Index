const assistantService = require('../services/assistantService');
const { successResponse, errorResponse } = require('../utils/responseHelper');
const HTTP_STATUS = require('../constants/httpStatus');
const ERROR_CODES = require('../constants/errorCodes');

/**
 * AI Assistant Controller: Chat, Context Grounding & Conversation Management
 */
const chatMessage = async (req, res, next) => {
  try {
    const { message, context, conversationId, sessionId } = req.body;
    const userId = req.user ? req.user._id : null;

    const result = await assistantService.processQuery(message, context || {}, {
      conversationId,
      sessionId,
      userId,
    });

    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

const createConversation = async (req, res, next) => {
  try {
    const { activeCity, title, sessionId } = req.body;
    const userId = req.user ? req.user._id : null;

    const conversation = await assistantService.createConversation({
      userId,
      sessionId,
      activeCity,
      title,
    });

    return successResponse(res, conversation, {}, HTTP_STATUS.CREATED);
  } catch (err) {
    next(err);
  }
};

const getConversations = async (req, res, next) => {
  try {
    const userId = req.user ? req.user._id : null;
    const sessionId = req.query.sessionId || null;

    const conversations = await assistantService.getConversations({ userId, sessionId });
    return successResponse(res, conversations);
  } catch (err) {
    next(err);
  }
};

const getConversationHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const history = await assistantService.getConversationHistory(id);

    if (!history || !history.conversation) {
      return errorResponse(res, ERROR_CODES.NOT_FOUND, 'Conversation session not found', [], HTTP_STATUS.NOT_FOUND);
    }

    return successResponse(res, history);
  } catch (err) {
    next(err);
  }
};

const deleteConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user._id : null;
    const sessionId = req.query.sessionId || null;

    const deleted = await assistantService.deleteConversation(id, { userId, sessionId });
    if (!deleted) {
      return errorResponse(res, ERROR_CODES.NOT_FOUND, 'Conversation not found or already deleted', [], HTTP_STATUS.NOT_FOUND);
    }

    return successResponse(res, { deleted: true, message: 'Conversation deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  chatMessage,
  createConversation,
  getConversations,
  getConversationHistory,
  deleteConversation,
};
