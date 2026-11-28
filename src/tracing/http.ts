import axios, { type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api.config';
import { newId } from './ids';
import { log, type Outcome } from './logger';
import { sessionForRequest } from './session';
import type { Trace } from './trace';

type Reference = { requestId: string; traceId: string };
type Attempt = Reference & { sessionId: string; start: number; method: string; path: string };
declare module 'axios' {
  interface AxiosRequestConfig {
    trace?: Trace;
    tracingSessionId?: string;
    tracingAttempt?: Attempt;
  }
  interface AxiosError {
    requestId?: string;
    traceId?: string;
  }
}
const references = new WeakMap<object, Reference>();
let lastReference: Reference | undefined;
export function getLastReference(): Reference | undefined { return lastReference; }
export function getReference(value: unknown): Reference | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const saved = references.get(value);
  if (saved) return saved;
  if (axios.isAxiosError(value) && value.requestId && value.traceId) return { requestId: value.requestId, traceId: value.traceId };
  return undefined;
}
function responseId(data: unknown, header: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'error' in data) {
    const error: unknown = data.error;
    if (error && typeof error === 'object' && 'request_id' in error && typeof error.request_id === 'string' && error.request_id) return error.request_id;
  }
  if (data && typeof data === 'object' && 'request_id' in data && typeof data.request_id === 'string' && data.request_id) return data.request_id;
  return typeof header === 'string' && header ? header : fallback;
}
function validId(id: string): boolean { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id); }
const safeSegments = new Set(['auth', 'logout', 'api', 'portal', 'languages']);
function collectSegments(value: unknown): void {
  if (typeof value === 'string') value.split('/').filter(Boolean).forEach(segment => safeSegments.add(segment));
  else if (typeof value === 'function') collectSegments((value as (id: string) => string)(':param'));
  else if (value && typeof value === 'object') Object.values(value).forEach(collectSegments);
}
collectSegments(API_ENDPOINTS);
function safePath(url: URL): string {
  return url.pathname.split('/').map(segment => {
    let decoded: string;
    try { decoded = decodeURIComponent(segment); } catch { return ':param'; }
    if (!decoded) return '';
    if (decoded.includes('@') || /^\d+$/.test(decoded) || decoded.length > 32 || !safeSegments.has(decoded)) return ':param';
    return decoded;
  }).join('/');
}
export function allowedOrigins(): Set<string> {
  const configured = import.meta.env.VITE_TRACING_ALLOWED_ORIGINS as string | undefined;
  const origins = configured === undefined ? [API_BASE_URL] : configured.split(',');
  const result = new Set<string>();
  for (const item of origins) {
    try {
      if (!item.trim()) continue;
      const url = new URL(item.trim(), typeof window === 'undefined' ? undefined : window.location.href);
      if (url.protocol === 'http:' || url.protocol === 'https:') result.add(url.origin);
    } catch { /* Invalid entries are not allowed. */ }
  }
  return result;
}
function resolveUrl(client: AxiosInstance, config: InternalAxiosRequestConfig): URL | undefined {
  try {
    const base = typeof window !== 'undefined' ? window.location.href : undefined;
    return new URL(client.getUri(config), base);
  } catch { return undefined; }
}
function finish(attempt: Attempt, response: AxiosResponse | undefined, outcome: Outcome): Reference {
  const id = responseId(response?.data, response ? Object.entries(response.headers).find(([key]) => key.toLowerCase() === 'x-request-id')?.[1] : undefined, attempt.requestId);
  const reference = { requestId: id, traceId: attempt.traceId };
  if (lastReference?.requestId === attempt.requestId) lastReference = reference;
  if (response?.data && typeof response.data === 'object') references.set(response.data, reference);
  log(outcome === 'aborted' ? 'info' : outcome === 'success' ? 'info' : 'warn', {
    event: 'request_end', method: attempt.method, path: attempt.path, sessionId: attempt.sessionId,
    requestId: validId(id) ? id : attempt.requestId, traceId: attempt.traceId, durationMs: Math.max(0, Date.now() - attempt.start),
    ...(response ? { status: response.status } : {}), outcome,
  });
  return reference;
}
export function instrumentAxios(client: AxiosInstance): void {
  client.interceptors.request.use(config => {
    const url = resolveUrl(client, config);
    if (!url || !allowedOrigins().has(url.origin)) {
      config.headers.delete('X-Session-Id');
      config.headers.delete('X-Trace-Id');
      config.headers.delete('X-Request-Id');
      delete config.tracingAttempt;
      return config;
    }
    const sessionId = config.tracingSessionId && validId(config.tracingSessionId) ? config.tracingSessionId : sessionForRequest();
    const suppliedTrace = config.trace?.traceId ?? config.tracingAttempt?.traceId;
    const traceId = suppliedTrace && validId(suppliedTrace) ? suppliedTrace : newId();
    const requestId = newId();
    config.tracingAttempt = { sessionId, traceId, requestId, start: Date.now(), method: (config.method ?? 'get').toUpperCase(), path: safePath(url) };
    if (import.meta.env.VITE_TRACING_ENABLED !== 'false') {
      config.headers.set('X-Session-Id', sessionId);
      config.headers.set('X-Trace-Id', traceId);
      config.headers.set('X-Request-Id', requestId);
    }
    lastReference = { requestId, traceId };
    log('debug', { event: 'request_start', sessionId, traceId, requestId, method: config.tracingAttempt.method, path: config.tracingAttempt.path });
    return config;
  });
  client.interceptors.response.use(response => {
    const attempt = response.config.tracingAttempt;
    if (attempt) finish(attempt, response, 'success');
    return response;
  }, (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const attempt = error.config?.tracingAttempt;
      if (attempt) {
        const outcome: Outcome = axios.isCancel(error) || error.code === 'ERR_CANCELED' ? 'aborted'
          : error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' ? 'timeout'
          : error.response ? 'http_error' : 'network_error';
        const reference = finish(attempt, error.response, outcome);
        error.requestId = reference.requestId;
        error.traceId = reference.traceId;
        references.set(error, reference);
      }
    }
    return Promise.reject(error);
  });
}
