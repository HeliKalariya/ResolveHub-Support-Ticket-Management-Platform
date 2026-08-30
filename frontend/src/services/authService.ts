import api from './api';
import type { User } from '../types';

export const login = (email: string, password: string) => api.post<{ token: string; user: User }>('/auth/login', { email, password }).then((response) => response.data);
export const register = (name: string, email: string, password: string) => api.post<{ message: string }>('/auth/register', { name, email, password }).then((response) => response.data);
export const verifyEmail = (email: string, code: string) => api.post<{ message: string }>('/auth/verify-email', { email, code }).then((response) => response.data);
export const resendVerification = (email: string) => api.post<{ message: string }>('/auth/resend-verification', null, { params: { email } }).then((response) => response.data);
export const googleAuthorizationUrl = () => (import.meta.env.VITE_API_URL || 'http://localhost:8081/api').replace(/\/api$/, '') + '/oauth2/authorization/google';

