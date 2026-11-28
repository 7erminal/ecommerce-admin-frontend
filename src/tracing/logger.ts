export type Outcome = 'success' | 'http_error' | 'network_error' | 'timeout' | 'aborted';
type RequestLog = {
  event: 'request_start' | 'request_end';
  method: string;
  path: string;
  sessionId: string;
  traceId: string;
  requestId: string;
  durationMs?: number;
  status?: number;
  outcome?: Outcome;
};
type RotationLog = { event: 'session_rotated'; oldSessionId: string; newSessionId: string };
export type LogEntry = RequestLog | RotationLog;

export function log(level: 'debug' | 'info' | 'warn' | 'error', entry: LogEntry): void {
  if (import.meta.env.PROD && (level === 'debug' || level === 'info')) return;
  // Only the explicitly typed, constructed fields above are accepted: no headers, bodies or arbitrary errors.
  console[level](entry);
}
