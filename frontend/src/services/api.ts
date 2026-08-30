import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081/api' });
api.interceptors.request.use((config) => { const token = localStorage.getItem('resolvehub_token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
export const message = (error: unknown) => { const response = (error as { response?: { status?: number; data?: { message?: string } } }).response; if (response?.data?.message) return response.data.message; if (response?.status === 401) return 'Your session has expired. Please log in again.'; if (response?.status === 403) return 'You do not have permission to perform this action.'; return 'Something went wrong. Please try again.'; };
export default api;
