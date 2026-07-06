/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, Layers, CheckCircle } from 'lucide-react';

interface OfflinePageProps {
  children: React.ReactNode;
}

export default function OfflinePage({ children }: OfflinePageProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [checkingConnection, setCheckingConnection] = useState(false);
  const [retrySuccess, setRetrySuccess] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleManualRetry = () => {
    setCheckingConnection(true);
    
    // Attempt pinging an active static asset to double-check online connectivity
    fetch('/index.html', { method: 'HEAD', cache: 'no-store' })
      .then(() => {
        setIsOnline(true);
        setRetrySuccess(true);
        setTimeout(() => setRetrySuccess(false), 2000);
      })
      .catch(() => {
        // Still offline
        setIsOnline(false);
      })
      .finally(() => {
        setCheckingConnection(false);
      });
  };

  if (!isOnline) {
    return (
      <div id="offline-recovery-panel" className="min-h-screen bg-[#fcfbf9] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-8 text-center space-y-6 shadow-xl">
          
          <div className="mx-auto w-16 h-16 bg-amber-50 dark:bg-amber-950/20 text-amber-600 rounded-2xl flex items-center justify-center animate-pulse">
            <WifiOff className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-amber-650 uppercase tracking-widest block">Offline Mode Enabled</span>
            <h2 className="text-2xl font-display font-extrabold text-stone-950 dark:text-stone-50 tracking-tight">Connectivity Interrupted</h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              We detected a loss in your network connection. Don't worry—the platform's Progressive Web App (PWA) has cached read and draft capability active.
            </p>
          </div>

          <div className="border border-stone-100 dark:border-stone-850 bg-stone-50/50 dark:bg-stone-950/50 p-4 rounded-xl text-left space-y-2 text-[11px] text-stone-600 dark:text-stone-400">
            <span className="font-mono font-bold uppercase text-[9px] text-stone-400 tracking-wider block">Available local assets:</span>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Read cached publications from memory</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Compose articles to write and save locally</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>View local profiles and offline telemetry</span>
            </div>
          </div>

          <button
            onClick={handleManualRetry}
            disabled={checkingConnection}
            className="w-full px-4 py-3 bg-indigo-650 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {checkingConnection ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Probing Network Signal...</span>
              </>
            ) : retrySuccess ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-200" />
                <span>Connected! Restoring feed...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Verify Connection Signal</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
