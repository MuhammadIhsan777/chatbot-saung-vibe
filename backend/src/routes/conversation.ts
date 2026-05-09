import { Router } from 'express';
import {
  getAllConversations,
  createConversation,
  getConversationDetail,
  renameConversation,
  deleteConversation,
  sendMessage,
  getMessages,
} from '@/controllers/conversation.js';
import { authMiddleware } from '@/middlewares/auth.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * GET /conversations
 * Retrieve all conversations for the authenticated user
 */
router.get('/', getAllConversations);

/**
 * POST /conversations
 * Create a new conversation
 * Body: { title?: string }
 */
router.post('/', createConversation);

/**
 * GET /conversations/:id
 * Get a specific conversation with all its messages
 */
router.get('/:id', getConversationDetail);

/**
 * PUT /conversations/:id
 * Rename a conversation
 * Body: { title: string }
 */
router.put('/:id', renameConversation);

/**
 * DELETE /conversations/:id
 * Delete a conversation (soft delete)
 */
router.delete('/:id', deleteConversation);

/**
 * POST /conversations/:id/messages
 * Send a message in a conversation
 * Body: { content: string }
 */
router.post('/:id/messages', sendMessage);

/**
 * GET /conversations/:id/messages
 * Get all messages in a conversation
 */
router.get('/:id/messages', getMessages);

export default router;
