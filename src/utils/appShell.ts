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

const WEB_HOME_REDIRECT_KEY = 'thezeroes_web_auto_redirected';
const APP_HOME_BYPASS_KEY = 'thezeroes_app_home_bypass';

export function hasWebAutoRedirected(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(WEB_HOME_REDIRECT_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWebAutoRedirected(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(WEB_HOME_REDIRECT_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

export function hasAppHomeBypass(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(APP_HOME_BYPASS_KEY) === '1';
  } catch {
    return false;
  }
}

export function allowAppHomeVisit(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(APP_HOME_BYPASS_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAppHomeBypass(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(APP_HOME_BYPASS_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

