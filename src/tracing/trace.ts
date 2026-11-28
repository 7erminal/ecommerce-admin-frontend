import { newId } from './ids';
export type Trace = { readonly traceId: string };
export function withTrace<T>(_action: string, action: (trace: Trace) => T): T {
  return action({ traceId: newId() });
}
