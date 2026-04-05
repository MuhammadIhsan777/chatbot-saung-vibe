import jwt from 'jsonwebtoken';
import config from '@/config/index.js';
import { AuthPayload } from '@/types/index.js';

export const generateToken = (payload: AuthPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpire,
  });
};

export const verifyToken = (token: string): AuthPayload => {
  return jwt.verify(token, config.jwtSecret) as AuthPayload;
};
