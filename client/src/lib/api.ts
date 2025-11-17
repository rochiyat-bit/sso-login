import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Repository API
export const repositoryApi = {
  getAll: () => api.get('/api/repositories'),
  getOne: (id: string) => api.get(`/api/repositories/${id}`),
  create: (data: { name: string; url: string; description?: string }) =>
    api.post('/api/repositories', data),
  update: (id: string, data: Partial<{ name: string; url: string; description: string; is_active: boolean }>) =>
    api.put(`/api/repositories/${id}`, data),
  delete: (id: string) => api.delete(`/api/repositories/${id}`),
  toggle: (id: string) => api.patch(`/api/repositories/${id}/toggle`),
  getStats: () => api.get('/api/repositories/stats/summary'),
};

// User API
export const userApi = {
  getProfile: () => api.get('/api/user/profile'),
  updateProfile: (data: { name: string }) => api.put('/api/user/profile', data),
  getActivity: (limit = 50, offset = 0) =>
    api.get(`/api/user/activity?limit=${limit}&offset=${offset}`),
  getSessions: () => api.get('/api/user/sessions'),
  revokeSession: (id: string) => api.delete(`/api/user/sessions/${id}`),
  getStats: () => api.get('/api/user/stats'),
};
