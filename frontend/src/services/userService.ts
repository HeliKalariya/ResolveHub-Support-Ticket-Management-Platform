import api from './api';
import type { Role, User } from '../types';

export const users = () => api.get<User[]>('/users').then((r) => r.data);
export const supportUsers = () => api.get<User[]>('/users/support').then((r) => r.data);
export const createUser = (data: { name: string; email: string; password: string; role: 'USER' | 'SUPPORT' }) => api.post<User>('/users', data).then((r) => r.data);
export const changeRole = (id: number, role: Role) => api.patch<User>(`/users/${id}/role`, { role }).then((r) => r.data);
export const changeEnabled = (id: number, enabled: boolean) => api.patch<User>(`/users/${id}/status`, { enabled }).then((r) => r.data);
export const currentUser = () => api.get<User>('/users/me').then((r) => r.data);
export const changeMyPassword = (currentPassword: string, newPassword: string) =>
  api.patch('/users/me/password', { currentPassword, newPassword });

