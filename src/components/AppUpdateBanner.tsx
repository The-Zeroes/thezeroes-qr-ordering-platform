import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { fetchLatestReleaseManifest } from '../shared/downloads';
import { apiRequest } from '../utils/api';
import { getNativeDownloadPlatform, isNativeAppShell } from '../utils/appShell';

const CLIENT_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.7.0';
const DISMISSED_VER_KEY = 'tz_dismissed_update_ver';
const R2_CHECK_AT_KEY = 'tz_r2_update_checked_at';
const R2_CHECK_TTL_MS = 6 * 60 * 60 * 1000; // Check R2 at most once every 6 hours to protect free tier

function compareSemVer(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function isPatchOnlyVersion(currentVer: string, targetVer: string): boolean {
  const [curX, curY] = currentVer.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const [tgtX, tgtY] = targetVer.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  return tgtX === curX && tgtY === curY;
}

/**
 * Global non-blocking update notification toast/banner.
 * - Web / PWA: checks /api/public/platform-status & SW updates so the website
 *   updates immediately even if a native CI build fails.
 * - Native app shells (APK / Desktop): ONLY shows the Download button once
 *   Cloudflare R2's latest.json reports a newer X/Y release (or a critical Z patch)
 *   with a ready asset URL.
 */
export function AppUpdateBanner() {
  const [updateReady, setUpdateReady] = useState(false);
  const [targetVersion, setTargetVersion] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [reloading, setReloading] = useState(false);
  const nativePlatform = getNativeDownloadPlatform();
  const isNative = isNativeAppShell();
  const [nativeDownloadUrl, setNativeDownloadUrl] = useState<string | null>(null);

  const isVersionDismissed = (nextVer: string) => {
    try {
      const acked = sessionStorage.getItem(DISMISSED_VER_KEY);
      return Boolean(acked && compareSemVer(nextVer, acked) <= 0);
    } catch {
      return false;
    }
  };

  const checkForUpdate = useCallback(async () => {
    try {
      if (isNative && nativePlatform) {
        // Throttle R2 latest.json reads to protect Cloudflare R2 free-tier request caps
        try {
          const lastAt = Number(localStorage.getItem(R2_CHECK_AT_KEY) || '0');
          if (Number.isFinite(lastAt) && lastAt > 0 && Date.now() - lastAt < R2_CHECK_TTL_MS) {
            return;
          }
          localStorage.setItem(R2_CHECK_AT_KEY, String(Date.now()));
        } catch {
          // Ignore storage errors
        }
        // Native apps wait for R2 latest.json (written only after GH Actions finishes & uploads)
        const manifest = await fetchLatestReleaseManifest();
        const r2Ver = manifest?.version?.trim() || '';
        const assetUrl = manifest?.downloads?.[nativePlatform] || '';
        const isPatchOnly = Boolean(r2Ver && isPatchOnlyVersion(CLIENT_VERSION, r2Ver));
        const shouldNotifyNative =
          Boolean(r2Ver && assetUrl && compareSemVer(r2Ver, CLIENT_VERSION) > 0) &&
          (!isPatchOnly || Boolean(manifest?.critical));

        if (shouldNotifyNative) {
          if (isVersionDismissed(r2Ver)) return;
          setNativeDownloadUrl(assetUrl);
          setTargetVersion(r2Ver);
          setUpdateReady(true);
        } else {
          setUpdateReady(false);
        }
        return;
      }

      // Web / PWA updates independently from native builds
      const status = await apiRequest<{
        appVersion?: string;
        lastNotifiedVersion?: string | null;
      }>('/api/public/platform-status');
      const serverVer = status.appVersion?.trim() || '';
      const notifiedVer = status.lastNotifiedVersion?.trim() || '';
      const newerServer = serverVer && compareSemVer(serverVer, CLIENT_VERSION) > 0 ? serverVer : '';
      const newerNotified =
        notifiedVer && compareSemVer(notifiedVer, CLIENT_VERSION) > 0 ? notifiedVer : '';
      const nextVer = newerServer || newerNotified;
      if (nextVer) {
        if (isVersionDismissed(nextVer)) return;
        setTargetVersion(nextVer);
        setUpdateReady(true);
      } else {
        setUpdateReady(false);
      }
    } catch {
      // Ignore offline / transient errors
    }
  }, [isNative, nativePlatform]);

  useEffect(() => {
    void checkForUpdate();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    }, 300_000);
    const onFocus = () => void checkForUpdate();
    const onOnline = () => void checkForUpdate();
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);

    const onSwControllerChange = () => {
      if (!isNative) setUpdateReady(true);
    };
    if (!isNative && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', onSwControllerChange);
    }

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      if (!isNative && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', onSwControllerChange);
      }
    };
  }, [checkForUpdate, isNative]);

  const handleReload = async () => {
    setReloading(true);
    try {
      if (targetVersion) {
        sessionStorage.setItem(DISMISSED_VER_KEY, targetVersion);
      }
    } catch {
      // ignore storage errors
    }
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } finally {
      window.location.reload();
    }
  };

  const isPatchOnly = Boolean(targetVersion && isPatchOnlyVersion(CLIENT_VERSION, targetVersion));

  if (!updateReady || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#1C1C1E] text-white border border-white/15 shadow-2xl px-4 py-3 flex items-center justify-between gap-3 no-print"
    >
      <div className="min-w-0">
        <div className="text-xs font-bold text-white truncate">
          {isNative && targetVersion
            ? `Update ready · v${targetVersion.replace(/^v/i, '')}`
            : 'New update available'}
        </div>
        <div className="text-[11px] text-white/70 truncate">
          {isNative && nativeDownloadUrl
            ? isPatchOnly
              ? `Critical fix (you're on v${CLIENT_VERSION.replace(/^v/i, '')}).`
              : `New features (you're on v${CLIENT_VERSION.replace(/^v/i, '')}).`
            : 'Refresh to load the latest improvements.'}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {isNative && nativeDownloadUrl ? (
          <a
            href={nativeDownloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 px-3 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Download</span>
          </a>
        ) : (
          <button
            type="button"
            disabled={reloading}
            onClick={() => void handleReload()}
            className="h-8 px-3 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${reloading ? 'animate-spin' : ''}`} />
            <span>{reloading ? 'Updating...' : 'Update'}</span>
          </button>
        )}
        {!isNative && (
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              try {
                if (targetVersion) {
                  sessionStorage.setItem(DISMISSED_VER_KEY, targetVersion);
                }
              } catch {
                // ignore storage errors
              }
            }}
            aria-label="Dismiss update notification"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
