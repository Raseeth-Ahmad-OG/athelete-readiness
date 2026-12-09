import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StateMessage } from './StateMessage';

interface State {
  error: Error | null;
}

/**
 * Catches rendering bugs (not API errors — those are handled by each query)
 * so one broken component doesn't blank the whole screen.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this would go to an error-reporting service.
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <StateMessage
          tone="error"
          title="Something went wrong on this screen"
          action={
            <button className="btn" onClick={() => window.location.reload()}>
              Reload
            </button>
          }
        >
          The problem has been logged. Reloading usually fixes it.
        </StateMessage>
      );
    }
    return this.props.children;
  }
}
