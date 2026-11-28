import { Component, type ReactNode } from 'react';
import { getLastReference } from '../tracing/http';
import { getSessionId } from '../tracing/session';

type State = { failed: boolean; sessionId?: string; requestId?: string };
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(): void {
    this.setState({ sessionId: getSessionId(), requestId: getLastReference()?.requestId });
  }
  render() {
    if (this.state.failed) return <main><p>Something went wrong.</p><p>Session: {this.state.sessionId}</p><p>Last request: {this.state.requestId ?? 'None'}</p></main>;
    return this.props.children;
  }
}
