import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
  componentStack: string | null;
}

/**
 * Catches render-time errors in the app and shows the message and stack on
 * screen instead of leaving the user with a blank white page.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    error: null,
    componentStack: null,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Keep the component stack alongside the JS stack so the on-screen report
    // points at the component that actually failed.
    this.setState({ componentStack: errorInfo.componentStack ?? null });
    console.error('Unhandled app error:', error, errorInfo);
  }

  private handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    const { error, componentStack } = this.state;

    if (error) {
      return (
        <div
          className="min-h-screen flex items-center justify-center px-4 py-8 bg-navy-50 dark:bg-navy-950"
          role="alert"
        >
          <div className="w-full max-w-2xl card p-6 space-y-4">
            <div>
              <h1 className="text-xl font-bold text-error-600 dark:text-error-400">
                Something went wrong
              </h1>
              <p className="text-sm text-navy-500 dark:text-navy-400 mt-1">
                The app hit an unexpected error. Details are below so the page does not go blank.
              </p>
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-navy-900 dark:text-navy-50">Error</h2>
              <pre
                data-testid="error-boundary-message"
                className="overflow-auto rounded-card bg-error-50 dark:bg-error-900/20 p-3 text-sm text-error-700 dark:text-error-300 whitespace-pre-wrap"
              >
                {error.message || String(error)}
              </pre>
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-navy-900 dark:text-navy-50">Stack</h2>
              <pre
                data-testid="error-boundary-stack"
                className="overflow-auto rounded-card bg-navy-100 dark:bg-navy-900 p-3 text-xs text-navy-800 dark:text-navy-200 whitespace-pre-wrap"
              >
                {error.stack ?? 'No stack trace available'}
              </pre>
            </div>

            {componentStack && (
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-navy-900 dark:text-navy-50">
                  Component stack
                </h2>
                <pre
                  data-testid="error-boundary-component-stack"
                  className="overflow-auto rounded-card bg-navy-100 dark:bg-navy-900 p-3 text-xs text-navy-800 dark:text-navy-200 whitespace-pre-wrap"
                >
                  {componentStack}
                </pre>
              </div>
            )}

            <button type="button" onClick={this.handleReload} className="btn btn-primary w-full">
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
