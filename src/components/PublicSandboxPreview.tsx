import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BedDouble,
  Bell,
  ChefHat,
  Home,
  LayoutDashboard,
  RotateCcw,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import type { ServiceLocationType, ThemePreference } from '../shared/types';
import {
  activatePublicSandboxInterceptor,
  getPublicSandboxBadges,
  getPublicSandboxSession,
  getPublicSandboxStaff,
  resetPublicSandboxStore,
  SANDBOX_AUTH_TOKEN,
  SANDBOX_RESTAURANT_SLUG,
  subscribePublicSandboxState,
} from '../utils/publicSandboxStore';
import { applyThemeClass } from '../utils/theme';
import { CashierView } from './CashierView';
import { GuestMenuView } from './GuestMenuView';
import { IosSheet } from './IosSheet';
import { KitchenDashboard } from './KitchenDashboard';
import { RestaurantAdmin } from './RestaurantAdmin';
import { ThemeSwitch } from './ui/ThemeSwitch';
import { WaiterScreen } from './WaiterScreen';

type SandboxRoleTab = 'guest' | 'waiter' | 'kitchen' | 'cashier' | 'admin';

interface PublicSandboxPreviewProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onToggleTheme: (next: ThemePreference) => void;
}

const WELCOME_DISMISSED_KEY = 'tz_public_sandbox_welcome_dismissed';

const ROLE_TABS: Array<{
  id: SandboxRoleTab;
  title: string;
  shortTitle: string;
}> = [
  { id: 'guest', title: 'Guest Preview', shortTitle: 'Guest' },
  { id: 'waiter', title: 'Waiter', shortTitle: 'Waiter' },
  { id: 'kitchen', title: 'Kitchen (KDS)', shortTitle: 'KDS' },
  { id: 'cashier', title: 'Cashier (POS)', shortTitle: 'POS' },
  { id: 'admin', title: 'Admin', shortTitle: 'Admin' },
];

export function PublicSandboxPreview({
  onNavigate,
  theme,
  onToggleTheme,
}: PublicSandboxPreviewProps) {
  const [interceptorReady, setInterceptorReady] = useState(false);
  const [activeTab, setActiveTab] = useState<SandboxRoleTab>('guest');
  const [locationType, setLocationType] = useState<ServiceLocationType>('table');
  const [resetKey, setResetKey] = useState(0);
  const [tabThemes, setTabThemes] = useState<Record<SandboxRoleTab, ThemePreference>>({
    guest: 'light',
    waiter: 'light',
    kitchen: 'dark',
    cashier: 'light',
    admin: 'light',
  });
  const [badges, setBadges] = useState(() => getPublicSandboxBadges());
  const [toast, setToast] = useState<string | null>(null);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(WELCOME_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const outerThemeRef = useRef<ThemePreference>(theme);

  // Activate zero-network in-memory API & WS interceptor BEFORE rendering real child components
  useLayoutEffect(() => {
    const deactivate = activatePublicSandboxInterceptor();
    setInterceptorReady(true);
    const unsub = subscribePublicSandboxState(() => {
      setBadges(getPublicSandboxBadges());
    });
    setBadges(getPublicSandboxBadges());
    return () => {
      unsub();
      deactivate();
      // Restore outer host theme cleanly when leaving /sandbox
      const restore = outerThemeRef.current;
      queueMicrotask(() => {
        applyThemeClass(restore);
      });
    };
  }, []);

  const currentTabTheme = tabThemes[activeTab] ?? 'light';

  useEffect(() => {
    applyThemeClass(currentTabTheme);
  }, [currentTabTheme]);

  const handleToggleActiveTabTheme = useCallback(
    (next: ThemePreference) => {
      setTabThemes((prev) => ({ ...prev, [activeTab]: next }));
      applyThemeClass(next);
      onToggleTheme(next);
    },
    [activeTab, onToggleTheme],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  // Sandbox-safe navigation: NEVER leaves /sandbox to real store routes
  const handleSandboxNavigate = useCallback(
    (targetPath: string) => {
      const clean = targetPath.split('?')[0].split('#')[0];
      if (clean === '/waiter') {
        setActiveTab('waiter');
        return;
      }
      if (clean === '/kitchen') {
        setActiveTab('kitchen');
        return;
      }
      if (clean === '/cashier') {
        setActiveTab('cashier');
        return;
      }
      if (clean === '/admin' || clean === '/preview') {
        setActiveTab('admin');
        return;
      }
      if (clean.startsWith('/menu/')) {
        setActiveTab('guest');
        return;
      }
      showToast('Sandbox mode stays isolated — use Home to exit.');
    },
    [showToast],
  );

  const handleSandboxLogout = useCallback(() => {
    setActiveTab('guest');
    showToast('Public sandbox stays signed in — use Home to exit.');
  }, [showToast]);

  const handleReset = useCallback(() => {
    resetPublicSandboxStore();
    setResetKey((k) => k + 1);
    setBadges(getPublicSandboxBadges());
    showToast('Harborview Bistro sandbox reset to sample data.');
  }, [showToast]);

  const handleCloseWelcome = () => {
    if (dontShowAgain) {
      try {
        window.localStorage.setItem(WELCOME_DISMISSED_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    setWelcomeOpen(false);
  };

  const ownerSession = useMemo(
    () => getPublicSandboxSession('restaurant_owner'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resetKey],
  );
  const waiterStaff = useMemo(
    () => getPublicSandboxStaff('waiter'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resetKey],
  );
  const kitchenStaff = useMemo(
    () => getPublicSandboxStaff('kitchen'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [resetKey],
  );

  const getTabIcon = (id: SandboxRoleTab, isCurrent: boolean) => {
    switch (id) {
      case 'guest':
        return (
          <Smartphone
            className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-[#007AFF]' : 'text-blue-400'}`}
          />
        );
      case 'waiter':
        return (
          <Bell
            className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-emerald-600' : 'text-emerald-400'}`}
          />
        );
      case 'kitchen':
        return (
          <ChefHat
            className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-orange-600' : 'text-orange-400'}`}
          />
        );
      case 'cashier':
        return (
          <Wallet
            className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-emerald-600' : 'text-emerald-400'}`}
          />
        );
      case 'admin':
        return (
          <LayoutDashboard
            className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-indigo-600' : 'text-indigo-400'}`}
          />
        );
    }
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-[#F2F2F7] dark:bg-[#050508]">
      {/* Dark Browser-Tabbed Sandbox Bar (matches AdminSandboxPreview.tsx) */}
      <div className="shrink-0 z-50 bg-[#1C1C1E] text-white border-b border-white/10 shadow-md">
        <div className="flex items-center gap-1.5 px-2.5 h-12">
          {/* Open Browser Tabs (all 5 pinned open) */}
          <div
            role="tablist"
            aria-label="Public Sandbox role views"
            className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0 py-1"
          >
            {ROLE_TABS.map((tab) => {
              const isCurrent = tab.id === activeTab;
              const badge = badges[tab.id] ?? 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 h-8 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                    isCurrent
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-white/8 hover:bg-white/14 text-white/85'
                  }`}
                >
                  {getTabIcon(tab.id, isCurrent)}
                  <span className="hidden sm:inline">{tab.title}</span>
                  <span className="sm:hidden">{tab.shortTitle}</span>
                  {badge > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#FF3B30] text-white text-[10px] font-extrabold tabular-nums shrink-0 leading-4">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Sandbox Controls */}
          <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-white/10">
            <div className="hidden md:flex items-center bg-white/10 rounded-full p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLocationType('table')}
                className={`px-2.5 h-6 rounded-full inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  locationType === 'table'
                    ? 'bg-[#007AFF] text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <UtensilsCrossed className="w-3 h-3" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setLocationType('room')}
                className={`px-2.5 h-6 rounded-full inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  locationType === 'room'
                    ? 'bg-[#007AFF] text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <BedDouble className="w-3 h-3" />
                Room
              </button>
            </div>

            <ThemeSwitch
              theme={currentTabTheme}
              onToggle={handleToggleActiveTabTheme}
              compact
              className="!h-8 !w-8 !bg-white/10 hover:!bg-white/20 !text-white"
            />

            <button
              type="button"
              onClick={handleReset}
              title="Reset sandbox data"
              className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-[#FF3B30]/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="h-8 px-3 rounded-full bg-white text-black hover:bg-white/90 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Sandbox Viewport (non-scrolling transformed frame so fixed bars stay pinned) */}
      <div className="flex-1 min-h-0 relative overflow-hidden [transform:translateZ(0)]">
        <div data-sandbox-scroller="true" className="h-full overflow-y-auto">
          {interceptorReady && activeTab === 'guest' && (
            <GuestMenuView
              key={`pub-sb-guest-${locationType}-${resetKey}`}
              slug={SANDBOX_RESTAURANT_SLUG}
              tableCode="preview"
              sandboxAuthToken={SANDBOX_AUTH_TOKEN}
              sandboxLocationType={locationType}
              embeddedInSandbox
              onSandboxEvent={() => setBadges(getPublicSandboxBadges())}
              onExit={() => onNavigate('/')}
              onNavigate={handleSandboxNavigate}
              theme={currentTabTheme}
              onToggleTheme={handleToggleActiveTabTheme}
              onSyncTheme={handleToggleActiveTabTheme}
            />
          )}

          {interceptorReady && activeTab === 'waiter' && (
            <WaiterScreen
              key={`pub-sb-waiter-${resetKey}`}
              session={ownerSession}
              onNavigate={handleSandboxNavigate}
              onLogout={handleSandboxLogout}
              theme={currentTabTheme}
              onToggleTheme={handleToggleActiveTabTheme}
              embeddedInSandbox
              previewStaff={waiterStaff}
            />
          )}

          {interceptorReady && activeTab === 'kitchen' && (
            <KitchenDashboard
              key={`pub-sb-kitchen-${resetKey}`}
              session={ownerSession}
              onNavigate={handleSandboxNavigate}
              onLogout={handleSandboxLogout}
              theme={currentTabTheme}
              onToggleTheme={handleToggleActiveTabTheme}
              embeddedInSandbox
              previewStaff={kitchenStaff}
              onSandboxOrderReady={() => setBadges(getPublicSandboxBadges())}
            />
          )}

          {interceptorReady && activeTab === 'cashier' && (
            <CashierView
              key={`pub-sb-cashier-${resetKey}`}
              session={ownerSession}
              onNavigate={handleSandboxNavigate}
              onLogout={handleSandboxLogout}
              theme={currentTabTheme}
              onToggleTheme={handleToggleActiveTabTheme}
            />
          )}

          {interceptorReady && activeTab === 'admin' && (
            <RestaurantAdmin
              key={`pub-sb-admin-${resetKey}`}
              session={ownerSession}
              onNavigate={handleSandboxNavigate}
              onLogout={handleSandboxLogout}
              onRefreshSession={async () => ownerSession}
              theme={currentTabTheme}
              onToggleTheme={handleToggleActiveTabTheme}
            />
          )}
        </div>
      </div>

      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-[#1C1C1E]/95 text-white text-xs font-semibold shadow-2xl border border-white/10 backdrop-blur-md whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Welcome IosSheet */}
      <IosSheet
        open={welcomeOpen}
        onClose={handleCloseWelcome}
        ariaLabel="Welcome to Harborview Bistro Public Live Sandbox"
        maxWidthClass="sm:max-w-md"
        dark={currentTabTheme === 'dark'}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#007AFF]/15 text-[#007AFF] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Welcome to Live Sandbox
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Harborview Bistro &amp; Suites · Real App UI
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseWelcome}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 inline-flex items-center justify-center cursor-pointer"
              aria-label="Close welcome guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
            You are interacting with the <strong>real</strong> Guest, Waiter, Kitchen (KDS), Cashier (POS), and Admin screens — powered by a 100% isolated in-memory adapter with zero login, zero network calls, and zero real store data.
          </p>

          <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Don&apos;t show this welcome guide again</span>
          </label>

          <button
            type="button"
            onClick={handleCloseWelcome}
            className="w-full h-11 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-sm font-semibold cursor-pointer ios-press"
          >
            Start Exploring
          </button>
        </div>
      </IosSheet>
    </div>
  );
}
