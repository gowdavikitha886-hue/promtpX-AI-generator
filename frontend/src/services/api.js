import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const publicApi = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

publicApi.interceptors.request.use((config) => {
  config.headers['x-free-trial'] = 'true';
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (data) => api.post('/auth/google', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const promptsAPI = {
  create: (data) => api.post('/prompts', data),
  createFree: (data) => publicApi.post('/prompts', data),
  getAll: (params) => api.get('/prompts', { params }),
  search: (q) => api.get('/prompts/search', { params: { q } }),
  toggleBookmark: (id) => api.patch(`/prompts/${id}/bookmark`),
  delete: (id) => api.delete(`/prompts/${id}`),
  getPDF: (id) => api.get(`/prompts/${id}/pdf`),
};

export const chatsAPI = {
  create: () => api.post('/chats'),
  getAll: () => api.get('/chats'),
  getOne: (id) => api.get(`/chats/${id}`),
  sendMessage: (id, data) => api.post(`/chats/${id}/message`, data),
  delete: (id) => api.delete(`/chats/${id}`),
  clear: (id) => api.post(`/chats/${id}/clear`),
};

export const imagesAPI = {
  create: (data) => api.post('/images', data),
  getAll: (params) => api.get('/images', { params }),
  toggleFavorite: (id) => api.patch(`/images/${id}/favorite`),
  delete: (id) => api.delete(`/images/${id}`),
};

export const userAPI = {
  getDashboard: () => api.get('/user/dashboard'),
  deleteAccount: () => api.delete('/user/account'),
};

export default api;
