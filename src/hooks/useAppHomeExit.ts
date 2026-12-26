import { useCallback, useEffect, useRef, useState } from 'react';
import { allowAppHomeVisit, isInstalledAppShell } from '../utils/appShell';

export const APP_HOME_EXIT_EVENT = 'thezeroes:app-home-exit-hint';
const DOUBLE_TAP_WINDOW_MS = 2200;

function emitHomeExitHint(visible: boolean) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ visible: boolean }>(APP_HOME_EXIT_EVENT, {
      detail: { visible },
    }),
  );
}

/**
 * Guards navigation to the homepage ('/') from staff dashboards and the login screen.
 * - On web browsers: navigates immediately on a single tap.
 * - On installed/native app shells (Android/Desktop/PWA): requires a double tap
 *   within 2.2s and sets a session bypass so the app won't immediately bounce back.
 */
export function useAppHomeExit(onExitHome: () => void) {
  const [armed, setArmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearArm = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setArmed(false);
    emitHomeExitHint(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleHomeExit = useCallback(() => {
    if (!isInstalledAppShell()) {
      onExitHome();
      return;
    }

    if (armed) {
      clearArm();
      allowAppHomeVisit();
      onExitHome();
      return;
    }

    setArmed(true);
    emitHomeExitHint(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setArmed(false);
      emitHomeExitHint(false);
    }, DOUBLE_TAP_WINDOW_MS);
  }, [armed, clearArm, onExitHome]);

  return { handleHomeExit, armed };
}
