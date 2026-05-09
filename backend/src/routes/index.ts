import { Router, Request, Response } from 'express';
import { sendSuccess } from '@/utils/response.js';
import authRoutes from '@/routes/auth.js';
import conversationRoutes from '@/routes/conversation.js';

const router = Router();

// Health check
router.get('/health', (req: Request, res: Response) => {
  sendSuccess(res, { status: 'OK' }, 'Server is running', 200);
});

// Auth routes
router.use('/auth', authRoutes);

// Conversation routes
router.use('/conversations', conversationRoutes);

export default router;
