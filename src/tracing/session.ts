import { newId } from './ids';
import { log } from './logger';

export const INACTIVITY_MS = 30 * 60 * 1000;
const KEY = 'tracing_session';
const PENDING_KEY = 'tracing_previous_session';
type StoredSession = { id: string; lastActivity: number; expired: boolean };
let state: StoredSession | undefined;
let pendingOldId: string | undefined;

function read(): StoredSession | undefined {
  try {
    if (typeof window === 'undefined') return undefined;
    const value: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null');
    if (value && typeof value === 'object' && 'id' in value && 'lastActivity' in value && 'expired' in value &&
      typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.id) &&
      typeof value.lastActivity === 'number' && typeof value.expired === 'boolean') {
      return { id: value.id, lastActivity: value.lastActivity, expired: value.expired };
    }
  } catch { /* Storage can be unavailable in private mode. */ }
  return undefined;
}
function save(): void {
  try {
    if (typeof window !== 'undefined' && state) window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* In-memory state remains authoritative. */ }
}
function load(): StoredSession | undefined {
  state ??= read();
  return state;
}
function create(oldId?: string): string {
  state = { id: newId(), lastActivity: Date.now(), expired: false };
  save();
  if (oldId) log('warn', { event: 'session_rotated', oldSessionId: oldId, newSessionId: state.id });
  pendingOldId = undefined;
  try { if (typeof window !== 'undefined') window.sessionStorage.removeItem(PENDING_KEY); } catch { /* Ignore storage failures. */ }
  return state.id;
}
/** Activity never creates a session. Remember expiry even if the user returns before the next request. */
export function recordActivity(): void {
  const current = load();
  if (!current) return;
  const now = Date.now();
  current.expired ||= now - current.lastActivity >= INACTIVITY_MS;
  current.lastActivity = now;
  save();
}
export function getSessionId(): string {
  const current = load();
  if (!current) {
    try {
      const stored = typeof window === 'undefined' ? null : window.sessionStorage.getItem(PENDING_KEY);
      if (!pendingOldId && stored && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(stored)) pendingOldId = stored;
    } catch { /* Ignore storage failures. */ }
    return create(pendingOldId);
  }
  save(); // Restore the value if another part of the app cleared sessionStorage.
  return current.id;
}
export function sessionForRequest(): string {
  const current = load();
  const id = current && (current.expired || Date.now() - current.lastActivity >= INACTIVITY_MS)
    ? create(current.id) : getSessionId();
  recordActivity();
  return id;
}
/** Rotate on successful authentication, before auth-change listeners start new requests. */
export function rotateSession(): string {
  const oldId = load()?.id ?? pendingOldId;
  return create(oldId);
}
/** Logout invalidates immediately, but defers generation and its rotation event until next use. */
export function endSession(): void {
  pendingOldId = load()?.id ?? pendingOldId;
  state = undefined;
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(KEY);
      if (pendingOldId) window.sessionStorage.setItem(PENDING_KEY, pendingOldId);
    }
  } catch { /* Ignore storage failures. */ }
}
