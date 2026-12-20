import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const rawMsg = error instanceof Error ? error.message : String(error);
    return {
      hasError: true,
      message: rawMsg,
    };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo) {
    console.error('TAZRZIT ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'An unexpected error occurred while rendering the atelier view.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          friendly = `Database access notice (${parsed.operationType ?? 'operation'}): ${parsed.error}`;
        }
      } catch {
        if (this.state.message) friendly = this.state.message;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B0C0E] p-6 text-[#F5F0E8]">
          <div className="w-full max-w-lg border border-[#C9A661]/50 bg-[#131518] p-8">
            <div className="flex items-center gap-3 text-[#DFC080]">
              <span className="apple-glass-squircle flex h-10 w-10 shrink-0 items-center justify-center" aria-hidden="true">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <h1 className="font-display text-2xl font-semibold">TAZRZIT Atelier Notice</h1>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#D9C8AD]">{friendly}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#C9A661] bg-[#C9A661] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] hover:bg-[#DFC080]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Reload Marketplace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
