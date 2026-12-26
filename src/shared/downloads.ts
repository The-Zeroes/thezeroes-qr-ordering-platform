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
