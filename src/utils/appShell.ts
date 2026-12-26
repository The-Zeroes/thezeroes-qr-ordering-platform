export function isNativeAppShell(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    thezeroesDesktop?: { isDesktop?: boolean };
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  const uaElectron =
    typeof navigator !== 'undefined' && /\bElectron\/\d+/i.test(navigator.userAgent);
  return Boolean(w.thezeroesDesktop?.isDesktop || w.Capacitor?.isNativePlatform?.() || uaElectron);
}

export function isInstalledAppShell(): boolean {
  if (isNativeAppShell()) return true;
  if (typeof window === 'undefined') return false;
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(standalone);
}

export function getNativeDownloadPlatform(): 'android' | 'windows' | 'macos' | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  if (w.Capacitor?.isNativePlatform?.()) return 'android';
  if (isNativeAppShell()) {
    const ua = navigator.userAgent || '';
    if (/Mac/i.test(ua)) return 'macos';
    return 'windows';
  }
  return null;
}
