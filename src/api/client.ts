import axios from 'axios';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor: attach JWT ──
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hs_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: handle 401 ──
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only redirect on 401 if we're on a dashboard page AND there's no token
    // This prevents redirect loops
    if (err.response?.status === 401) {
      const token = localStorage.getItem('hs_token');
      const onDashboard = window.location.pathname.startsWith('/dashboard');
      if (onDashboard && !token) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export default api;
