import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Cravewick page error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen flex flex-col items-center justify-center bg-[#1B0C0A] text-[#FCF4EA] px-6 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#EBB956]">
            Cravewick
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold">
            Something went <span className="text-[#F4B942]">wrong</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#EFE2D4]/85">
            Please reload the page. If the problem continues, call us at
            +91 11 4820 1947.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-md bg-[#EBB956] hover:bg-[#F5C96E] text-[#170A08] font-semibold text-sm px-6 py-3 transition-colors"
          >
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
