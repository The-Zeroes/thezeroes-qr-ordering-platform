/**
 * Stable public Cloudflare R2 download URLs for Desktop POS & Android APK.
 * Safe to ship publicly (contains no API keys or private tokens).
 */
export const R2_DOWNLOAD_BASE_URL = 'https://pub-56441cd23e7a4f2c9b297b8e63c8ac4f.r2.dev';

export const LATEST_DOWNLOAD_URLS = {
  windows: `${R2_DOWNLOAD_BASE_URL}/latest/TheZeroes-Windows.exe`,
  macos: `${R2_DOWNLOAD_BASE_URL}/latest/TheZeroes-macOS.dmg`,
  android: `${R2_DOWNLOAD_BASE_URL}/latest/TheZeroes-Android.apk`,
  manifest: `${R2_DOWNLOAD_BASE_URL}/latest.json`,
} as const;

export interface DownloadUrls {
  windows: string;
  macos: string;
  android: string;
}

export interface ReleaseManifest {
  version: string;
  tag: string;
  releasedAt?: string;
  critical?: boolean;
  downloads: Partial<DownloadUrls>;
}

let cachedPromise: Promise<DownloadUrls> | null = null;

/**
 * Fetches R2 latest.json directly (written only after GitHub Actions succeeds
 * and all platform installers are uploaded to R2).
 */
export async function fetchLatestReleaseManifest(): Promise<ReleaseManifest | null> {
  try {
    const res = await fetch(`${LATEST_DOWNLOAD_URLS.manifest}?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Partial<ReleaseManifest> | null;
    if (!json || typeof json.version !== 'string' || !json.downloads) return null;
    return {
      version: json.version.trim(),
      tag: typeof json.tag === 'string' ? json.tag.trim() : `v${json.version.trim()}`,
      releasedAt: typeof json.releasedAt === 'string' ? json.releasedAt : undefined,
      critical: Boolean(json.critical),
      downloads: json.downloads,
    };
  } catch {
    return null;
  }
}

/**
 * Fetches latest.json from R2 to resolve versioned installer URLs
 * (e.g. TheZeroes-v1.26.0.apk instead of TheZeroes-Android (1).apk).
 * Falls back safely to the stable /latest/ URLs on any error.
 */
export function fetchLatestDownloadUrls(): Promise<DownloadUrls> {
  if (!cachedPromise) {
    cachedPromise = fetchLatestReleaseManifest()
      .then((manifest) => ({
        windows: manifest?.downloads?.windows || LATEST_DOWNLOAD_URLS.windows,
        macos: manifest?.downloads?.macos || LATEST_DOWNLOAD_URLS.macos,
        android: manifest?.downloads?.android || LATEST_DOWNLOAD_URLS.android,
      }))
      .catch(() => ({
        windows: LATEST_DOWNLOAD_URLS.windows,
        macos: LATEST_DOWNLOAD_URLS.macos,
        android: LATEST_DOWNLOAD_URLS.android,
      }));
  }
  return cachedPromise;
}
