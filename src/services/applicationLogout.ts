import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';
import { instrumentAxios } from '../tracing/http';
import { endSession, sessionForRequest } from '../tracing/session';

const client = axios.create();
instrumentAxios(client);

/** This legacy logout uses sessionStorage, unlike AuthProvider's localStorage auth. */
export async function logoutApplication(): Promise<void> {
  const sessionId = sessionForRequest();
  let token: string | null = null;
  try {
    try { if (typeof window !== 'undefined') token = window.sessionStorage.getItem('token'); } catch { /* Storage may be unavailable. */ }
    await client.post(import.meta.env.VITE_LOGOUT_URL || `${API_BASE_URL}/auth/logout`, {}, {
      headers: { Authorization: `Bearer ${token}` },
      tracingSessionId: sessionId,
    });
  } finally {
    try {
      if (typeof window !== 'undefined') {
        for (const key of ['token', 'refreshToken', 'username', 'userId', 'applicationCode']) window.sessionStorage.removeItem(key);
      }
    } catch { /* End the session even when storage is unavailable. */ }
    endSession();
  }
}
