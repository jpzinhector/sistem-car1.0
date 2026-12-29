import { apiFetch } from '@/lib/api-client';
import type { SessionUser } from '@/types/auth';
import type { ForgotPasswordInput, LoginInput } from './schemas';

export const authService = {
  login: (input: LoginInput) =>
    apiFetch<{ user: SessionUser }>('/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  logout: () => apiFetch<void>('/auth/logout', { method: 'POST' }),
  me: () => apiFetch<SessionUser>('/auth/me'),
  forgotPassword: (input: ForgotPasswordInput) =>
    apiFetch<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
};
