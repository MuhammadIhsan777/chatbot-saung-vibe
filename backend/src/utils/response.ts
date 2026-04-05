import { Response } from 'express';
import { ApiResponse } from '@/types/index.js';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): Response<ApiResponse<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  message: string = 'Error',
  error?: string,
  statusCode: number = 500
): Response<ApiResponse<null>> => {
  return res.status(statusCode).json({
    success: false,
    message,
    error,
  });
};
