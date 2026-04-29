import axios from 'axios';

// In dev, same-origin `/api` is proxied by Vite to the backend (avoids CORS).
// Set VITE_API_URL when the UI is served separately (e.g. production CDN).
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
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

// Response interceptor: only force logout when an authenticated request was rejected.
// (Avoids clearing session on 401 from /auth/login or from calls that never sent a token.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = String(error.config?.url || '');
      const isAuthRoute =
        url.includes('auth/login') || url.includes('auth/register');
      const headers = error.config?.headers || {};
      const sentAuth = !!(headers.Authorization || headers.authorization);
      if (sentAuth && !isAuthRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
