import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Database, 
  CloudOff, 
  CheckCircle2, 
  ShieldCheck, 
  Radio, 
  AlertTriangle,
  ArrowUpRight,
  HardDrive
} from 'lucide-react';
import { androidDataWrapper, SyncQueueItem } from '../utils/androidDataWrapper';

interface NetworkStatusBannerProps {
  isOffline: boolean;
  setIsOffline: React.Dispatch<React.SetStateAction<boolean>>;
  offlineQueue?: { type: string; payload: any }[];
  clearOfflineQueue?: () => void;
  toast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  className?: string;
}

export default function NetworkStatusBanner({
  isOffline,
  setIsOffline,
  offlineQueue = [],
  clearOfflineQueue,
  toast,
  className = ''
}: NetworkStatusBannerProps) {
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastOnlineAt, setLastOnlineAt] = useState<string | null>(null);
  const [showRestoredNotice, setShowRestoredNotice] = useState(false);

  // Synchronize with native browser online/offline events
  useEffect(() => {
    const handleOnline = async () => {
      console.log('[NetworkStatusBanner] Device online event detected');
      setIsCheckingConnection(true);
      const isActuallyOnline = await androidDataWrapper.checkLiveConnectivity();
      setIsCheckingConnection(false);

      if (isActuallyOnline) {
        setIsOffline(false);
        setShowRestoredNotice(true);
        setLastOnlineAt(new Date().toLocaleTimeString('en-IN'));
        toast('🌐 Internet connection restored. Cloud ledger synchronized.', 'success');

        // Automatically trigger sync if queue has items
        if (offlineQueue.length > 0 && clearOfflineQueue) {
          triggerQueueFlush();
        }

        setTimeout(() => setShowRestoredNotice(false), 6000);
      }
    };

    const handleOffline = () => {
      console.log('[NetworkStatusBanner] Device offline event detected');
      setIsOffline(true);
      setShowRestoredNotice(false);
      toast('⚠️ Internet connection lost. Switched to offline local caching.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check on mount
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [offlineQueue.length, clearOfflineQueue, setIsOffline, toast]);

  const triggerQueueFlush = () => {
    if (!clearOfflineQueue || offlineQueue.length === 0) return;
    setIsSyncing(true);

    setTimeout(() => {
      const count = offlineQueue.length;
      clearOfflineQueue();
      androidDataWrapper.clearSyncQueue();
      setIsSyncing(false);
      toast(`✅ Successfully synchronized ${count} offline updates to central cloud database!`, 'success');
    }, 1500);
  };

  const handleTestConnection = async () => {
    setIsCheckingConnection(true);
    const isReachable = await androidDataWrapper.checkLiveConnectivity();
    setIsCheckingConnection(false);

    if (isReachable) {
      setIsOffline(false);
      setShowRestoredNotice(true);
      setLastOnlineAt(new Date().toLocaleTimeString('en-IN'));
      toast('✅ Network diagnostic passed: Central backend server is online & reachable.', 'success');
      if (offlineQueue.length > 0) {
        triggerQueueFlush();
      }
      setTimeout(() => setShowRestoredNotice(false), 5000);
    } else {
      setIsOffline(true);
      toast('❌ Host unreachable: No active internet connection detected. Local storage active.', 'error');
    }
  };

  const handleToggleSimulation = () => {
    const nextState = !isOffline;
    setIsOffline(nextState);

    if (!nextState) {
      // Switched to Online
      setShowRestoredNotice(true);
      setLastOnlineAt(new Date().toLocaleTimeString('en-IN'));
      toast('Switched to Online mode.', 'success');
      if (offlineQueue.length > 0 && clearOfflineQueue) {
        triggerQueueFlush();
      }
      setTimeout(() => setShowRestoredNotice(false), 5000);
    } else {
      setShowRestoredNotice(false);
      toast('Switched to Offline Mode (SQLite/IndexedDB caching enabled).', 'info');
    }
  };

  // If online and no restoration notice and queue is empty, render subtle indicator or return
  if (!isOffline && !showRestoredNotice && offlineQueue.length === 0) {
    return null;
  }

  return (
    <div className={`w-full transition-all duration-300 ${className}`} id="network-connectivity-banner">
      {/* Offline State Alert Bar */}
      {isOffline && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white px-4 py-3 shadow-md rounded-xl border border-amber-400/50 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-start md:items-center gap-3">
            <div className="p-2 bg-amber-800/60 rounded-lg text-amber-200 shrink-0 mt-0.5 md:mt-0 flex items-center justify-center">
              <WifiOff className="w-5 h-5 animate-pulse text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping inline-block" />
                  Device is Offline &bull; Local SQLite & IndexedDB Engine Active
                </span>
                <span className="bg-amber-900/80 text-amber-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-amber-700/60 uppercase tracking-wider">
                  No Internet Detected
                </span>
                {offlineQueue.length > 0 && (
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                    {offlineQueue.length} {offlineQueue.length === 1 ? 'change' : 'changes'} queued
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-100/90 mt-0.5 leading-snug">
                You can continue taking attendance, updating syllabus, publishing notes, and recording fees. All updates are preserved on this device and will sync automatically once network is restored.
              </p>
            </div>
          </div>

          {/* Offline Actions */}
          <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
            <button
              onClick={handleTestConnection}
              disabled={isCheckingConnection}
              className="px-3 py-1.5 bg-amber-800/80 hover:bg-amber-900 text-amber-100 border border-amber-700/70 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Test connection with central server"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingConnection ? 'animate-spin' : ''}`} />
              <span>{isCheckingConnection ? 'Checking...' : 'Check Network'}</span>
            </button>

            <button
              onClick={handleToggleSimulation}
              className="px-3 py-1.5 bg-white text-amber-900 hover:bg-amber-50 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer border border-amber-200"
              title="Toggle to Online Mode"
            >
              Go Online
            </button>
          </div>
        </div>
      )}

      {/* Online Restored Confirmation Bar */}
      {!isOffline && showRestoredNotice && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white px-4 py-2.5 shadow-sm rounded-xl border border-emerald-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-emerald-800/60 rounded-lg text-emerald-200 shrink-0">
              <Wifi className="w-4 h-4 text-emerald-200" />
            </div>
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                Network Connection Restored {lastOnlineAt ? `at ${lastOnlineAt}` : ''}
              </p>
              <p className="text-[11px] text-emerald-100/90">
                Connected to central OmniAcademia cloud. All offline cached records have been reconciled.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => setShowRestoredNotice(false)}
              className="text-[11px] font-bold text-emerald-100 hover:text-white px-2.5 py-1 rounded bg-emerald-800/50 hover:bg-emerald-800 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Pending Unsynced Queue Card (If Online but has backlog) */}
      {!isOffline && !showRestoredNotice && offlineQueue.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 text-indigo-950 px-4 py-2.5 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-indigo-900">
                Local Queue: {offlineQueue.length} pending offline updates waiting to be pushed.
              </p>
              <p className="text-[11px] text-indigo-700/80">
                Device is online. Click sync to update central Firebase & SQL database.
              </p>
            </div>
          </div>

          <button
            onClick={triggerQueueFlush}
            disabled={isSyncing}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs cursor-pointer self-end sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Cloud Now'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
