import { Router, Request, Response } from 'express';
import { sendSuccess, sendError } from '@/utils/response.js';

const router = Router();

// Health check
router.get('/health', (req: Request, res: Response) => {
  sendSuccess(res, { status: 'OK' }, 'Server is running', 200);
});

export default router;
