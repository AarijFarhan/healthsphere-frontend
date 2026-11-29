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

// ── Token refresh ──
const REFRESH_KEY = 'hs_refresh_token';
let refreshPromise: Promise<string> | null = null;

// /auth/me is a normal protected request; the other /auth calls must never trigger a refresh
const canRefreshFor = (url = '') => !url.startsWith('/auth/') || url === '/auth/me';

async function requestNewToken(failedToken: string): Promise<string> {
  // Another tab or an earlier refresh may already have replaced the token
  const current = localStorage.getItem('hs_token');
  if (current && current !== failedToken) return current;

  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) throw new Error('No refresh token');
  // Plain axios: no interceptors, so this call cannot loop
  const { data } = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken }, { timeout: 15000 });
  // Do not restore a session that was logged out or replaced meanwhile
  if (localStorage.getItem(REFRESH_KEY) !== refreshToken) throw new Error('Session changed');
  localStorage.setItem('hs_token', data.accessToken);
  localStorage.setItem(REFRESH_KEY, data.refreshToken);
  return data.accessToken;
}

/** One refresh at a time; parallel requests wait for the same promise. */
function refreshAccessToken(failedToken: string): Promise<string> {
  if (!refreshPromise) {
    const task = () => requestNewToken(failedToken);
    // The lock also stops two tabs from using the same refresh token, which would revoke it
    const run: Promise<string> = navigator.locks
      ? Promise.resolve(navigator.locks.request('hs_token_refresh', task)).then((token) => token)
      : task();
    refreshPromise = run.finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

// ── Response interceptor: handle 401 ──
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    // Use a readable message from the server when there is one
    const serverMessage = err.response?.data?.message;
    if (err.response?.status === 429) {
      err.message = 'Too many requests. Please wait a minute and try again.';
    } else if (typeof serverMessage === 'string' && serverMessage) {
      err.message = serverMessage;
    } else if (Array.isArray(serverMessage) && serverMessage.every((m) => typeof m === 'string')) {
      err.message = serverMessage.join(', ');
    }

    const request = err.config;
    const usedRefreshToken = localStorage.getItem(REFRESH_KEY);
    if (err.response?.status === 401 && request && !request._retried && usedRefreshToken && canRefreshFor(request.url)) {
      request._retried = true;
      const failedToken = String(request.headers?.Authorization || '').replace(/^Bearer /, '');
      try {
        await refreshAccessToken(failedToken);
      } catch {
        // Clear only if this is still the same session
        if (localStorage.getItem(REFRESH_KEY) === usedRefreshToken) {
          ['hs_token', 'hs_user', 'hs_profile', REFRESH_KEY].forEach((key) => localStorage.removeItem(key));
          if (window.location.pathname.startsWith('/dashboard')) window.location.href = '/login';
        }
        return Promise.reject(err);
      }
      return api(request);
    }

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
