import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

class MemoryStorage {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
  removeItem(key: string) { this.values.delete(key); }
  clear() { this.values.clear(); }
}
let sessionStorage: MemoryStorage;
let localStorage: MemoryStorage;
const origin = 'https://ecommerce.api.readils.com';
function response(config: InternalAxiosRequestConfig, data: unknown = {}, status = 200, headers = {}) {
  return { config, data, status, statusText: '', headers: new AxiosHeaders(headers) };
}
function requestHeaders(config: InternalAxiosRequestConfig) {
  return { request: String(config.headers.get('X-Request-Id')), trace: String(config.headers.get('X-Trace-Id')), session: String(config.headers.get('X-Session-Id')) };
}
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  sessionStorage = new MemoryStorage();
  localStorage = new MemoryStorage();
  const events = new EventTarget();
  vi.stubGlobal('window', { sessionStorage, location: { href: 'https://frontend.example/' }, addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events), dispatchEvent: events.dispatchEvent.bind(events) });
  vi.stubGlobal('localStorage', localStorage);
  vi.stubEnv('VITE_TRACING_ALLOWED_ORIGINS', origin);
  vi.stubEnv('VITE_TRACING_ENABLED', 'true');
  vi.spyOn(console, 'debug').mockImplementation(() => {});
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('session', () => {
  it('is lazy, survives refresh and prefers memory after storage clear', async () => {
    let session = await import('../src/tracing/session');
    expect(sessionStorage.values.size).toBe(0);
    const first = session.sessionForRequest();
    sessionStorage.clear();
    expect(session.getSessionId()).toBe(first);
    vi.resetModules();
    session = await import('../src/tracing/session');
    expect(session.getSessionId()).toBe(first);
  });
  it('rotates on login, logout and inactivity, including activity before the next request', async () => {
    const session = await import('../src/tracing/session');
    const initial = session.getSessionId();
    const login = session.rotateSession();
    expect(login).not.toBe(initial);
    session.endSession();
    sessionStorage.clear();
    const logout = session.getSessionId();
    expect(logout).not.toBe(login);
    vi.advanceTimersByTime(session.INACTIVITY_MS + 1);
    session.recordActivity();
    expect(sessionStorage.getItem('tracing_session')).toContain(logout);
    expect(session.sessionForRequest()).not.toBe(logout);
    expect(console.warn).toHaveBeenCalledWith(expect.objectContaining({ event: 'session_rotated', oldSessionId: login, newSessionId: logout }));
  });
  it('works when session storage throws', async () => {
    vi.stubGlobal('window', { get sessionStorage() { throw new Error('denied'); } });
    const session = await import('../src/tracing/session');
    const id = session.getSessionId();
    expect(session.getSessionId()).toBe(id);
  });
});

describe('HTTP instrumentation', () => {
  it('matches exact parsed origins, resolves relative URLs, and does not leak to lookalikes', async () => {
    const { instrumentAxios } = await import('../src/tracing/http');
    const seen: InternalAxiosRequestConfig[] = [];
    const client = axios.create({ baseURL: origin, adapter: async config => { seen.push(config); return response(config); } });
    instrumentAxios(client);
    await client.get('/v1/user/get-users?email=private@example.com');
    await client.get('https://ecommerce.api.readils.com.evil.example/v1/user/get-users');
    await client.get('https://cdn.example/image.png');
    expect(seen[0].headers.get('X-Session-Id')).toBeTruthy();
    expect(seen[0].headers.get('X-Request-Id')).toBeTruthy();
    expect(seen[0].headers.get('X-Trace-Id')).toBeTruthy();
    for (const config of seen.slice(1)) expect(config.headers.has('X-Request-Id')).toBe(false);
  });
  it('respects disabled injection', async () => {
    vi.stubEnv('VITE_TRACING_ENABLED', 'false');
    const { instrumentAxios } = await import('../src/tracing/http');
    const client = axios.create({ baseURL: origin, adapter: async config => response(config) });
    instrumentAxios(client);
    const result = await client.get('/v1/user/get-users');
    expect(result.config.headers.has('X-Trace-Id')).toBe(false);
  });
  it('reuses an explicit trace across calls but makes a request id per attempt', async () => {
    const { instrumentAxios } = await import('../src/tracing/http');
    const { withTrace } = await import('../src/tracing/trace');
    const seen: ReturnType<typeof requestHeaders>[] = [];
    const client = axios.create({ baseURL: origin, adapter: async config => { seen.push(requestHeaders(config)); return response(config); } });
    instrumentAxios(client);
    await withTrace('action', async trace => { await client.get('/v1/user/get-users', { trace }); await client.get('/v1/user/get-roles', { trace }); });
    expect(seen[0].trace).toBe(seen[1].trace);
    expect(seen[0].request).not.toBe(seen[1].request);
  });
  it('chooses body request id then header then client fallback without changing error classification', async () => {
    const { instrumentAxios, getReference } = await import('../src/tracing/http');
    let n = 0; let sent = '';
    const client = axios.create({ baseURL: origin, adapter: async config => {
      n++; sent = requestHeaders(config).request;
      const res = n === 1 ? response(config, { error: { request_id: 'body-id' } }, 500, { 'x-request-id': 'header-id' }) : n === 2 ? response(config, {}, 500, { 'x-request-id': 'header-id' }) : undefined;
      throw new AxiosError('failed', 'ERR_BAD_RESPONSE', config, undefined, res);
    } });
    instrumentAxios(client);
    for (const expected of ['body-id', 'header-id', 'fallback']) {
      try { await client.get('/v1/user/get-users'); throw new Error('expected failure'); }
      catch (error) { expect(getReference(error)?.requestId).toBe(expected === 'fallback' ? sent : expected); }
    }
  });
  it('classifies cancellation without error logging and redacts path and query values', async () => {
    const { instrumentAxios } = await import('../src/tracing/http');
    const client = axios.create({ baseURL: origin, adapter: async config => { throw new axios.CanceledError('cancelled', config); } });
    instrumentAxios(client);
    await expect(client.get('/v1/user/get-user/123/person%40example.com?password=secret')).rejects.toBeDefined();
    expect(console.error).not.toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
    expect(console.info).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'aborted', path: '/v1/user/:param/:param/:param' }));
    const entries = JSON.stringify([vi.mocked(console.debug).mock.calls, vi.mocked(console.info).mock.calls]);
    expect(entries).not.toMatch(/secret|example\.com|password|Authorization|cookie/i);
  });
});

describe('authentication retry', () => {
  it('uses a fresh request id on the 401 retry and joins refresh to the original trace', async () => {
    const seen: { url?: string; request: string; trace: string; session: string }[] = [];
    const token = { AccessToken: 'access', RefreshToken: 'refresh', ExpiresIn: 900 };
    localStorage.setItem('auth_tokens', JSON.stringify({ accessToken: 'old', refreshToken: 'old-refresh', accessTokenExpiresAt: Date.now() + 1000, refreshTokenExpiresAt: Date.now() + 100000, userType: 'admin' }));
    let first = true;
    const adapter: AxiosAdapter = async config => {
      seen.push({ url: config.url, ...requestHeaders(config) });
      if (config.url?.includes('sign-in') && first) { first = false; throw new AxiosError('unauthorized', 'ERR_BAD_REQUEST', config, undefined, response(config, {}, 401)); }
      return response(config, { Success: true, Result: { Token: token, UserType: 'admin' } });
    };
    // The service creates its own Axios instance from these defaults at import time.
    const axiosModule = (await import('axios')).default;
    const previousAdapter = axiosModule.defaults.adapter;
    axiosModule.defaults.adapter = adapter;
    try {
      const { authService } = await import('../src/services/authService');
      await authService.login({ Email: 'private@example.com', Password: 'secret' });
    } finally { axiosModule.defaults.adapter = previousAdapter; }
    expect(seen.map(item => item.url)).toEqual(['/v1/auth/sign-in', '/v1/auth/refresh-access-token', '/v1/auth/sign-in']);
    expect(new Set(seen.map(item => item.trace)).size).toBe(1);
    expect(new Set(seen.map(item => item.request)).size).toBe(3);
    expect(new Set(seen.map(item => item.session)).size).toBe(1);
  });
});

describe('additional contract cases', () => {
  it('retains the logout rotation across a page reload without reviving the old session', async () => {
    let session = await import('../src/tracing/session');
    const previous = session.getSessionId();
    session.endSession();
    vi.resetModules();
    session = await import('../src/tracing/session');
    const next = session.getSessionId();
    expect(next).not.toBe(previous);
    expect(console.warn).toHaveBeenCalledWith(expect.objectContaining({ event: 'session_rotated', oldSessionId: previous, newSessionId: next }));
  });
  it('leaves HTTP 200 error bodies untouched while exposing their request id', async () => {
    const { instrumentAxios, getReference } = await import('../src/tracing/http');
    const body = { Success: false, error: { request_id: 'body-id' } };
    const client = axios.create({ baseURL: origin, adapter: async config => response(config, body, 200, { 'X-Request-Id': 'header-id' }) });
    instrumentAxios(client);
    const result = await client.get('/v1/user/get-users');
    expect(result.data).toEqual(body);
    expect(getReference(result.data)?.requestId).toBe('body-id');
  });
  it('strips previously present tracing headers for third-party URLs', async () => {
    const { instrumentAxios } = await import('../src/tracing/http');
    const client = axios.create({ baseURL: origin, adapter: async config => response(config) });
    instrumentAxios(client);
    const result = await client.get('https://other.example/', { headers: { 'X-Session-Id': 'one', 'X-Trace-Id': 'two', 'X-Request-Id': 'three' } });
    expect(result.config.headers.has('X-Session-Id')).toBe(false);
    expect(result.config.headers.has('X-Trace-Id')).toBe(false);
    expect(result.config.headers.has('X-Request-Id')).toBe(false);
  });
  it('does not allow the frontend origin through an empty allowlist entry', async () => {
    vi.stubEnv('VITE_TRACING_ALLOWED_ORIGINS', `${origin},`);
    const { instrumentAxios } = await import('../src/tracing/http');
    const client = axios.create({ adapter: async config => response(config) });
    instrumentAxios(client);
    const result = await client.get('/other');
    expect(result.config.headers.has('X-Request-Id')).toBe(false);
  });
  it('generates a new session on successful login, not a failed login', async () => {
    const axiosModule = (await import('axios')).default;
    let success = false;
    const previousAdapter = axiosModule.defaults.adapter;
    axiosModule.defaults.adapter = async config => response(config, success
      ? { Success: true, Result: { Token: { AccessToken: 'a', RefreshToken: 'b', ExpiresIn: 900 }, UserType: 'admin' } }
      : { Success: false });
    try {
      const { authService } = await import('../src/services/authService');
      const session = await import('../src/tracing/session');
      const initial = session.getSessionId();
      await authService.login({ Email: 'private@example.com', Password: 'secret' });
      expect(session.getSessionId()).toBe(initial);
      success = true;
      await authService.login({ Email: 'other@example.com', Password: 'secret' });
      const authenticated = session.getSessionId();
      expect(authenticated).not.toBe(initial);
      await authService.refreshAccessToken();
      expect(session.getSessionId()).toBe(authenticated);
    } finally { axiosModule.defaults.adapter = previousAdapter; }
  });
});

describe('logging privacy', () => {
  it('does not log request headers, body, sensitive path segments or query values', async () => {
    const { instrumentAxios } = await import('../src/tracing/http');
    const client = axios.create({ baseURL: origin, adapter: async config => response(config) });
    instrumentAxios(client);
    await client.post('/v1/user/get-user/123/private%40example.com/verylongsecrettoken1234567890123456789?email=private@example.com',
      { password: 'password-value', name: 'Personal Name' }, { headers: { Authorization: 'Bearer secret-token', Cookie: 'cookie-value' } });
    const logs = JSON.stringify([vi.mocked(console.debug).mock.calls, vi.mocked(console.info).mock.calls, vi.mocked(console.warn).mock.calls]);
    for (const sensitive of ['private', 'example.com', 'password-value', 'Personal Name', 'secret-token', 'cookie-value', 'verylongsecrettoken', '123/']) {
      expect(logs).not.toContain(sensitive);
    }
    expect(logs).toContain(':param');
  });
});

describe('legacy application logout', () => {
  it('sends the captured session before clearing storage and defers rotation', async () => {
    const axiosModule = (await import('axios')).default;
    const priorAdapter = axiosModule.defaults.adapter;
    sessionStorage.setItem('token', 'private-token');
    let requestSession = '';
    axiosModule.defaults.adapter = async config => {
      requestSession = requestHeaders(config).session;
      expect(sessionStorage.getItem('token')).toBe('private-token');
      return response(config);
    };
    try {
      const session = await import('../src/tracing/session');
      const old = session.getSessionId();
      const { logoutApplication } = await import('../src/services/applicationLogout');
      await logoutApplication();
      expect(requestSession).toBe(old);
      expect(sessionStorage.getItem('token')).toBeNull();
      expect(sessionStorage.getItem('tracing_session')).toBeNull();
      expect(session.getSessionId()).not.toBe(old);
    } finally { axiosModule.defaults.adapter = priorAdapter; }
  });
});
