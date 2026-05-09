import { Request, Response } from 'express';
import prisma from '@/config/database.js';
import { sendSuccess, sendError } from '@/utils/response.js';
import { hashPassword, comparePassword } from '@/utils/password.js';
import { generateToken } from '@/utils/jwt.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, passwordConfirm } = req.body;

    // Validation
    if (!username || !email || !password || !passwordConfirm) {
      sendError(res, 'All fields are required', 'Validation error', 400);
      return;
    }

    if (password !== passwordConfirm) {
      sendError(res, 'Passwords do not match', 'Validation error', 400);
      return;
    }

    if (password.length < 6) {
      sendError(res, 'Password must be at least 6 characters', 'Validation error', 400);
      return;
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      sendError(
        res,
        'Username or email already exists',
        'User already registered',
        409
      );
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Get default chat limit from app settings
    const defaultLimitSetting = await prisma.appSetting.findUnique({
      where: { settingKey: 'default_chat_limit' },
    });

    const defaultChatLimit = defaultLimitSetting
      ? parseInt(defaultLimitSetting.settingValue, 10)
      : 10;

    // Create user with transaction
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: 'USER',
        chatLimit: {
          create: {
            maxConversations: defaultChatLimit,
            currentConversations: 0,
          },
        },
      },
      include: {
        chatLimit: true,
      },
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role as 'admin' | 'user',
    });

    sendSuccess(
      res,
      {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
      },
      'User registered successfully',
      201
    );
  } catch (err) {
    console.error('Register error:', err);
    sendError(res, 'Failed to register user', (err as Error).message, 500);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      sendError(res, 'Username and password are required', 'Validation error', 400);
      return;
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        chatLimit: true,
      },
    });

    if (!user) {
      sendError(res, 'Invalid credentials', 'User not found', 401);
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      sendError(res, 'This account has been deactivated', 'Unauthorized', 403);
      return;
    }

    // Compare password
    const passwordMatch = await comparePassword(password, user.password);

    if (!passwordMatch) {
      sendError(res, 'Invalid credentials', 'Wrong password', 401);
      return;
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role as 'admin' | 'user',
    });

    sendSuccess(
      res,
      {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          chatLimit: user.chatLimit,
        },
        token,
      },
      'Login successful',
      200
    );
  } catch (err) {
    console.error('Login error:', err);
    sendError(res, 'Failed to login', (err as Error).message, 500);
  }
};

export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'User not authenticated', 'Unauthorized', 401);
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        chatLimit: true,
      },
    });

    if (!user) {
      sendError(res, 'User not found', 'Not found', 404);
      return;
    }

    sendSuccess(
      res,
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        chatLimit: user.chatLimit,
      },
      'User data retrieved',
      200
    );
  } catch (err) {
    console.error('Get current user error:', err);
    sendError(res, 'Failed to get user data', (err as Error).message, 500);
  }
};
