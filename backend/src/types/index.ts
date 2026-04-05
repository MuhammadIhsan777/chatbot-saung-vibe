export interface AuthPayload {
  userId: number;
  username: string;
  role: 'admin' | 'user';
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
