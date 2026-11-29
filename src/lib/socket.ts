import { io, Socket } from 'socket.io-client';
import api from '../api/client';

const API_BASE: string = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api/v1';
const SOCKET_URL = API_BASE.replace(/\/api\/v1\/?$/, '');
const MAX_RETRIES = 3;

export interface LiveNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

let socket: Socket | null = null;
let retries = 0;
let connectedAt = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;

// One socket for the whole app, so pages can subscribe before it is connected
function getSocket(): Socket {
  if (socket) return socket;
  const created = io(`${SOCKET_URL}/notifications`, {
    autoConnect: false,
    // Runs on every (re)connect, so the current token is always sent
    auth: (callback) => callback({ token: localStorage.getItem('hs_token') }),
  });
  created.on('connect', () => { connectedAt = Date.now(); });
  created.on('disconnect', (reason) => {
    // socket.io does not retry by itself when the server closes the connection
    if (reason !== 'io server disconnect') return;
    if (Date.now() - connectedAt > 10000) retries = 0;
    scheduleReconnect();
  });
  socket = created;
  return created;
}

function scheduleReconnect() {
  if (retries >= MAX_RETRIES) return;
  retries += 1;
  clearTimeout(retryTimer);
  retryTimer = setTimeout(async () => {
    try {
      // The API client refreshes an expired access token during this request
      await api.get('/auth/me');
    } catch {
      if (localStorage.getItem('hs_token')) scheduleReconnect();
      return;
    }
    getSocket().connect();
  }, retries * 2000);
}

export function connectSocket() {
  retries = 0;
  const current = getSocket();
  if (!current.active) current.connect();
}

export function disconnectSocket() {
  clearTimeout(retryTimer);
  socket?.disconnect();
}

function subscribe<T>(event: string, handler: (payload: T) => void) {
  const current = getSocket();
  current.on(event, handler as (...args: any[]) => void);
  return () => { current.off(event, handler as (...args: any[]) => void); };
}

export const onNotification = (handler: (notification: LiveNotification) => void) =>
  subscribe('notification:new', handler);

export const onAppointmentStatus = (handler: (appointment: { id: string; status: string }) => void) =>
  subscribe('appointment:status', handler);
