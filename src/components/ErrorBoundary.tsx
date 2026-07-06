/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Copy, Check } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  copied: boolean;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    copied: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      copied: false
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught enterprise boundary error:", error, errorInfo);
    (this as any).setState({
      error,
      errorInfo
    });
  }

  private handleCopyTrace = () => {
    const { error, errorInfo } = this.state;
    const textToCopy = `Error: ${error?.message}\n\nStack:\n${error?.stack}\n\nComponent Stack:\n${errorInfo?.componentStack}`;
    navigator.clipboard.writeText(textToCopy);
    (this as any).setState({ copied: true });
    setTimeout(() => (this as any).setState({ copied: false }), 2000);
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div id="error-boundary-screen" className="min-h-screen bg-[#fcfbf9] dark:bg-stone-950 flex flex-col items-center justify-center p-6 text-stone-900 dark:text-stone-100 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-950">
          <div className="max-w-xl w-full bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-8 space-y-6 shadow-xl transition-all">
            
            {/* Header branding */}
            <div className="flex items-center gap-3 border-b border-stone-150 dark:border-stone-800 pb-5">
              <div className="p-3 bg-rose-50 dark:p-3 dark:bg-rose-950/40 rounded-xl text-rose-600 shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest block">Fatal Runtime Exception</span>
                <h1 className="text-xl font-display font-extrabold tracking-tight text-stone-950 dark:text-stone-50">Enterprise Error Recovery</h1>
              </div>
            </div>

            {/* Error Message */}
            <div className="space-y-2">
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                An unexpected condition has interrupted the platform session. Below are diagnostic details captured by the system boundary.
              </p>
              <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-xl">
                <p className="text-xs font-mono font-bold text-stone-800 dark:text-stone-200 break-words">
                  {this.state.error?.toString() || 'Unknown Application Error'}
                </p>
              </div>
            </div>

            {/* Debug trace details */}
            {this.state.errorInfo && (
              <details className="group border border-stone-150 dark:border-stone-800 rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between p-3.5 bg-stone-100/50 dark:bg-stone-900/50 text-xs font-bold text-stone-700 dark:text-stone-300 cursor-pointer list-none select-none select-text">
                  <span>Show Diagnostic Stack Trace</span>
                  <span className="text-[10px] font-mono text-stone-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <div className="p-4 bg-stone-950 text-stone-300 border-t border-stone-150 dark:border-stone-800">
                  <pre className="text-[10px] font-mono overflow-auto max-h-40 leading-normal scrollbar-thin">
                    {this.state.error?.stack}
                    {"\n\nComponent Stack:\n"}
                    {this.state.errorInfo.componentStack}
                  </pre>
                </div>
              </details>
            )}

            {/* Recovery actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-3 bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-indigo-200 dark:shadow-none"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>
              
              <button
                onClick={this.handleCopyTrace}
                className="px-4 py-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-stone-400 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {this.state.copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 font-bold">Trace Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-stone-400" />
                    <span>Copy Debug Info</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
