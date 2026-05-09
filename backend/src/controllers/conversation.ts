import { Request, Response } from 'express';
import prisma from '@/config/database.js';
import { sendSuccess, sendError } from '@/utils/response.js';

// Extend Express Request to include user info from auth middleware
interface AuthRequest extends Request {
  userId?: number;
  userRole?: string;
}

/**
 * GET /conversations
 * Get all conversations for the authenticated user
 */
export const getAllConversations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        userId,
        isDeleted: false,
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        messages: {
          select: { id: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Include message count for each conversation
    const conversationsWithCount = conversations.map((conv) => ({
      ...conv,
      messageCount: conv.messages.length,
      messages: undefined,
    }));

    sendSuccess(
      res,
      conversationsWithCount,
      'Conversations retrieved successfully',
      200
    );
  } catch (err) {
    console.error('Get conversations error:', err);
    sendError(res, 'Failed to retrieve conversations', (err as Error).message, 500);
  }
};

/**
 * POST /conversations
 * Create a new conversation
 */
export const createConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const { title } = req.body;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    // Check if user has reached the conversation limit
    const chatLimit = await prisma.chatLimit.findUnique({
      where: { userId },
    });

    if (!chatLimit) {
      sendError(
        res,
        'Chat limit not configured for this user',
        'Configuration error',
        400
      );
      return;
    }

    if (chatLimit.currentConversations >= chatLimit.maxConversations) {
      sendError(
        res,
        `You have reached the maximum number of conversations (${chatLimit.maxConversations})`,
        'Limit exceeded',
        429
      );
      return;
    }

    // Create conversation and update chat limit in transaction
    const conversation = await prisma.conversation.create({
      data: {
        userId,
        title: title || 'New Chat',
      },
    });

    // Update current conversation count
    await prisma.chatLimit.update({
      where: { userId },
      data: {
        currentConversations: chatLimit.currentConversations + 1,
      },
    });

    sendSuccess(
      res,
      {
        id: conversation.id,
        title: conversation.title,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      },
      'Conversation created successfully',
      201
    );
  } catch (err) {
    console.error('Create conversation error:', err);
    sendError(res, 'Failed to create conversation', (err as Error).message, 500);
  }
};

/**
 * GET /conversations/:id
 * Get a specific conversation detail with all messages
 */
export const getConversationDetail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(id),
        userId,
        isDeleted: false,
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
          select: {
            id: true,
            role: true,
            content: true,
            isTyping: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 'Not found', 404);
      return;
    }

    sendSuccess(res, conversation, 'Conversation retrieved successfully', 200);
  } catch (err) {
    console.error('Get conversation detail error:', err);
    sendError(
      res,
      'Failed to retrieve conversation',
      (err as Error).message,
      500
    );
  }
};

/**
 * PUT /conversations/:id
 * Rename a conversation
 */
export const renameConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    if (!title) {
      sendError(res, 'Title is required', 'Validation error', 400);
      return;
    }

    // Check if conversation exists and belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(id),
        userId,
        isDeleted: false,
      },
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 'Not found', 404);
      return;
    }

    // Update conversation title
    const updatedConversation = await prisma.conversation.update({
      where: { id: parseInt(id) },
      data: { title },
    });

    sendSuccess(
      res,
      {
        id: updatedConversation.id,
        title: updatedConversation.title,
        updatedAt: updatedConversation.updatedAt,
      },
      'Conversation renamed successfully',
      200
    );
  } catch (err) {
    console.error('Rename conversation error:', err);
    sendError(res, 'Failed to rename conversation', (err as Error).message, 500);
  }
};

/**
 * DELETE /conversations/:id
 * Delete a conversation (soft delete)
 */
export const deleteConversation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    // Check if conversation exists and belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(id),
        userId,
        isDeleted: false,
      },
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 'Not found', 404);
      return;
    }

    // Soft delete conversation
    await prisma.conversation.update({
      where: { id: parseInt(id) },
      data: { isDeleted: true },
    });

    // Update current conversation count
    const chatLimit = await prisma.chatLimit.findUnique({
      where: { userId },
    });

    if (chatLimit && chatLimit.currentConversations > 0) {
      await prisma.chatLimit.update({
        where: { userId },
        data: {
          currentConversations: chatLimit.currentConversations - 1,
        },
      });
    }

    sendSuccess(res, null, 'Conversation deleted successfully', 200);
  } catch (err) {
    console.error('Delete conversation error:', err);
    sendError(res, 'Failed to delete conversation', (err as Error).message, 500);
  }
};

/**
 * POST /conversations/:id/messages
 * Send a message in a conversation
 */
export const sendMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    if (!content) {
      sendError(res, 'Message content is required', 'Validation error', 400);
      return;
    }

    // Check if conversation exists and belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(id),
        userId,
        isDeleted: false,
      },
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 'Not found', 404);
      return;
    }

    // Create message from user
    const userMessage = await prisma.message.create({
      data: {
        conversationId: parseInt(id),
        userId,
        role: 'user',
        content,
      },
      select: {
        id: true,
        role: true,
        content: true,
        isTyping: true,
        createdAt: true,
      },
    });

    // TODO: Call Gemini API to get AI response
    // For now, we'll just send the user message
    // const aiResponse = await callGeminiAPI(content);

    sendSuccess(
      res,
      {
        message: userMessage,
        // aiMessage: will be added after Gemini integration
      },
      'Message sent successfully',
      201
    );
  } catch (err) {
    console.error('Send message error:', err);
    sendError(res, 'Failed to send message', (err as Error).message, 500);
  }
};

/**
 * GET /conversations/:id/messages
 * Get all messages in a conversation
 */
export const getMessages = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    if (!userId) {
      sendError(res, 'User not authenticated', 'Authentication error', 401);
      return;
    }

    // Check if conversation exists and belongs to user
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(id),
        userId,
        isDeleted: false,
      },
    });

    if (!conversation) {
      sendError(res, 'Conversation not found', 'Not found', 404);
      return;
    }

    const messages = await prisma.message.findMany({
      where: {
        conversationId: parseInt(id),
      },
      select: {
        id: true,
        role: true,
        content: true,
        isTyping: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    sendSuccess(res, messages, 'Messages retrieved successfully', 200);
  } catch (err) {
    console.error('Get messages error:', err);
    sendError(res, 'Failed to retrieve messages', (err as Error).message, 500);
  }
};
