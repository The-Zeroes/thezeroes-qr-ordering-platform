import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  BedDouble,
  Bell,
  Check,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Home,
  LayoutDashboard,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import dishLatte from '../assets/images/dish_ceylon_iced_latte_1796923876536.jpg';
import dishHoppers from '../assets/images/dish_hoppers_egg_1796924108253.jpg';
import dishKottu from '../assets/images/dish_kottu_roti_1796923873998.jpg';
import dishMojito from '../assets/images/dish_passion_mojito_1796923882628.jpg';
import dishPolRoti from '../assets/images/dish_pol_roti_brunch_1796924156435.jpg';
import dishWattalapam from '../assets/images/dish_wattalapam_cake_1796923887130.jpg';
import type { ThemePreference } from '../shared/types';
import { IosSheet } from './IosSheet';
import { CountBubble } from './ui/CountBubble';
import { ThemeSwitch } from './ui/ThemeSwitch';

type SandboxRoleTab = 'guest' | 'waiter' | 'kitchen' | 'cashier' | 'admin';
type LocationCode = 'T04' | 'R204';
type OrderChannel = 'table' | 'room' | 'counter';
type OrderStatus = 'received' | 'preparing' | 'ready' | 'served';
type PaymentMethod = 'cash' | 'card' | 'qr';

interface SandboxMenuItem {
  id: string;
  name: string;
  category: 'Mains' | 'Brunch' | 'Drinks' | 'Dessert';
  price: number;
  description: string;
  image: string;
  soldOut: boolean;
  prepMinutes: number;
}

interface SandboxOrderItem {
  itemId: string;
  name: string;
  price: number;
  qty: number;
}

interface SandboxOrder {
  id: string;
  orderNumber: string;
  location: string;
  channel: OrderChannel;
  items: SandboxOrderItem[];
  note: string;
  status: OrderStatus;
  createdAt: string;
  billed: boolean;
  paymentMethod?: PaymentMethod;
  subtotal: number;
  serviceCharge: number;
  total: number;
}

interface SandboxPinRequest {
  id: string;
  location: LocationCode;
  channel: 'table' | 'room';
  pin: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
}

interface SandboxServiceCall {
  id: string;
  location: string;
  channel: 'table' | 'room';
  type: 'waiter' | 'bill';
  status: 'open' | 'resolved';
  createdAt: string;
}

interface PublicSandboxPreviewProps {
  onNavigate: (path: string) => void;
  theme: ThemePreference;
  onToggleTheme: (next: ThemePreference) => void;
}

const WELCOME_DISMISSED_KEY = 'tz_public_sandbox_welcome_dismissed';
const SERVICE_CHARGE_RATE = 0.1;

function formatLkr(amount: number): string {
  return `LKR ${Math.round(amount).toLocaleString('en-US')}`;
}

function nowLabel(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildInitialMenu(): SandboxMenuItem[] {
  return [
    {
      id: 'kottu',
      name: 'Chicken Kottu Roti',
      category: 'Mains',
      price: 1850,
      description: 'Chopped godamba roti wok-tossed with spiced chicken, egg & curry sauce.',
      image: dishKottu,
      soldOut: false,
      prepMinutes: 12,
    },
    {
      id: 'hoppers',
      name: 'Egg Hoppers Trio',
      category: 'Brunch',
      price: 1250,
      description: 'Crisp fermented rice bowls served with lunu miris & coconut sambol.',
      image: dishHoppers,
      soldOut: false,
      prepMinutes: 9,
    },
    {
      id: 'pol-roti',
      name: 'Pol Roti Brunch Board',
      category: 'Brunch',
      price: 1450,
      description: 'Warm coconut flatbread with dhal curry, sambol & grilled chicken.',
      image: dishPolRoti,
      soldOut: false,
      prepMinutes: 10,
    },
    {
      id: 'iced-latte',
      name: 'Ceylon Iced Latte',
      category: 'Drinks',
      price: 890,
      description: 'Double espresso over chilled milk with a hint of palm treacle.',
      image: dishLatte,
      soldOut: false,
      prepMinutes: 4,
    },
    {
      id: 'mojito',
      name: 'Passion Fruit Mojito',
      category: 'Drinks',
      price: 950,
      description: 'Fresh passion pulp, garden mint, lime zest & sparkling soda.',
      image: dishMojito,
      soldOut: false,
      prepMinutes: 4,
    },
    {
      id: 'wattalapam',
      name: 'Wattalapam Cake',
      category: 'Dessert',
      price: 1100,
      description: 'Spiced jaggery coconut custard layered with toasted cashews.',
      image: dishWattalapam,
      soldOut: false,
      prepMinutes: 5,
    },
  ];
}

function makeTotals(subtotal: number) {
  const serviceCharge = Math.round(subtotal * SERVICE_CHARGE_RATE);
  return {
    subtotal,
    serviceCharge,
    total: subtotal + serviceCharge,
  };
}

function buildInitialOrders(): SandboxOrder[] {
  const o1Sub = 1850 + 890;
  const o2Sub = 1250 * 2 + 950;
  const o3Sub = 1450 + 1100;
  const o4Sub = 1850 + 950;
  return [
    {
      id: 'ord-seed-1',
      orderNumber: '#HB-101',
      location: 'T04',
      channel: 'table',
      items: [
        { itemId: 'kottu', name: 'Chicken Kottu Roti', price: 1850, qty: 1 },
        { itemId: 'iced-latte', name: 'Ceylon Iced Latte', price: 890, qty: 1 },
      ],
      note: 'Medium spice please',
      status: 'preparing',
      createdAt: '2m ago',
      billed: false,
      ...makeTotals(o1Sub),
    },
    {
      id: 'ord-seed-2',
      orderNumber: '#HB-102',
      location: 'R204',
      channel: 'room',
      items: [
        { itemId: 'hoppers', name: 'Egg Hoppers Trio', price: 1250, qty: 2 },
        { itemId: 'mojito', name: 'Passion Fruit Mojito', price: 950, qty: 1 },
      ],
      note: 'Extra lunu miris on the side',
      status: 'ready',
      createdAt: '5m ago',
      billed: false,
      ...makeTotals(o2Sub),
    },
    {
      id: 'ord-seed-3',
      orderNumber: '#HB-103',
      location: 'Counter',
      channel: 'counter',
      items: [
        { itemId: 'pol-roti', name: 'Pol Roti Brunch Board', price: 1450, qty: 1 },
        { itemId: 'wattalapam', name: 'Wattalapam Cake', price: 1100, qty: 1 },
      ],
      note: 'Takeaway box',
      status: 'received',
      createdAt: 'Just now',
      billed: false,
      ...makeTotals(o3Sub),
    },
    {
      id: 'ord-seed-4',
      orderNumber: '#HB-100',
      location: 'T02',
      channel: 'table',
      items: [
        { itemId: 'kottu', name: 'Chicken Kottu Roti', price: 1850, qty: 1 },
        { itemId: 'mojito', name: 'Passion Fruit Mojito', price: 950, qty: 1 },
      ],
      note: '',
      status: 'served',
      createdAt: '18m ago',
      billed: true,
      paymentMethod: 'card',
      ...makeTotals(o4Sub),
    },
  ];
}

function buildInitialPinRequests(): SandboxPinRequest[] {
  return [
    {
      id: 'pin-seed-1',
      location: 'T04',
      channel: 'table',
      pin: '4821',
      status: 'pending',
      requestedAt: '1m ago',
    },
  ];
}

function buildInitialCalls(): SandboxServiceCall[] {
  return [
    {
      id: 'call-seed-1',
      location: 'R204',
      channel: 'room',
      type: 'waiter',
      status: 'open',
      createdAt: '3m ago',
    },
  ];
}

const CATEGORIES: Array<'All' | SandboxMenuItem['category']> = [
  'All',
  'Mains',
  'Brunch',
  'Drinks',
  'Dessert',
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  received: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  preparing: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  ready: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  served: 'bg-slate-500/15 text-slate-600 dark:text-zinc-300 border-slate-500/25',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Received',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
};

export function PublicSandboxPreview({
  onNavigate,
  theme,
  onToggleTheme,
}: PublicSandboxPreviewProps) {
  const [activeTab, setActiveTab] = useState<SandboxRoleTab>('guest');
  const [menu, setMenu] = useState<SandboxMenuItem[]>(buildInitialMenu);
  const [orders, setOrders] = useState<SandboxOrder[]>(buildInitialOrders);
  const [pinRequests, setPinRequests] = useState<SandboxPinRequest[]>(buildInitialPinRequests);
  const [calls, setCalls] = useState<SandboxServiceCall[]>(buildInitialCalls);
  const [orderSeq, setOrderSeq] = useState<number>(104);

  // Guest view state
  const [location, setLocation] = useState<LocationCode>('T04');
  const [category, setCategory] = useState<'All' | SandboxMenuItem['category']>('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderNote, setOrderNote] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [unlockedLocations, setUnlockedLocations] = useState<Record<LocationCode, boolean>>({
    T04: false,
    R204: false,
  });

  // Kitchen filter
  const [kdsChannel, setKdsChannel] = useState<'all' | OrderChannel>('all');

  // Cashier walk-in counter builder
  const [counterCart, setCounterCart] = useState<Record<string, number>>({});
  const [counterNote, setCounterNote] = useState('');
  const [counterPayMethod, setCounterPayMethod] = useState<PaymentMethod>('cash');

  // Toast message
  const [toast, setToast] = useState<string | null>(null);

  // Welcome sheet
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(WELCOME_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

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

  const handleReset = () => {
    setMenu(buildInitialMenu());
    setOrders(buildInitialOrders());
    setPinRequests(buildInitialPinRequests());
    setCalls(buildInitialCalls());
    setOrderSeq(104);
    setLocation('T04');
    setCategory('All');
    setCart({});
    setOrderNote('');
    setPinInput('');
    setPinError(null);
    setUnlockedLocations({ T04: false, R204: false });
    setKdsChannel('all');
    setCounterCart({});
    setCounterNote('');
    setCounterPayMethod('cash');
    showToast('Sandbox reset to Harborview Bistro sample data.');
  };

  // Badge counts
  const pendingPins = useMemo(
    () => pinRequests.filter((r) => r.status === 'pending'),
    [pinRequests],
  );
  const openCalls = useMemo(() => calls.filter((c) => c.status === 'open'), [calls]);
  const readyOrders = useMemo(() => orders.filter((o) => o.status === 'ready'), [orders]);
  const kdsActiveOrders = useMemo(
    () => orders.filter((o) => o.status === 'received' || o.status === 'preparing'),
    [orders],
  );
  const openBillGroups = useMemo(() => {
    const map = new Map<string, SandboxOrder[]>();
    for (const o of orders) {
      if (!o.billed) {
        const list = map.get(o.location) ?? [];
        list.push(o);
        map.set(o.location, list);
      }
    }
    return Array.from(map.entries()).map(([loc, locOrders]) => {
      const subtotal = locOrders.reduce((acc, o) => acc + o.subtotal, 0);
      return {
        location: loc,
        channel: locOrders[0].channel,
        orders: locOrders,
        ...makeTotals(subtotal),
      };
    });
  }, [orders]);

  const waiterBadge = pendingPins.length + openCalls.length + readyOrders.length;
  const kitchenBadge = kdsActiveOrders.length;
  const cashierBadge = openBillGroups.length;
  const guestActiveOrders = useMemo(
    () => orders.filter((o) => o.location === location && !o.billed),
    [orders, location],
  );

  const filteredMenu = useMemo(
    () => (category === 'All' ? menu : menu.filter((m) => m.category === category)),
    [menu, category],
  );

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menu.find((m) => m.id === id);
        return item ? { item, qty } : null;
      })
      .filter(Boolean) as Array<{ item: SandboxMenuItem; qty: number }>;
  }, [cart, menu]);

  const cartSubtotal = useMemo(
    () => cartItems.reduce((acc, row) => acc + row.item.price * row.qty, 0),
    [cartItems],
  );

  const counterCartItems = useMemo(() => {
    return Object.entries(counterCart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menu.find((m) => m.id === id);
        return item ? { item, qty } : null;
      })
      .filter(Boolean) as Array<{ item: SandboxMenuItem; qty: number }>;
  }, [counterCart, menu]);

  const counterSubtotal = useMemo(
    () => counterCartItems.reduce((acc, row) => acc + row.item.price * row.qty, 0),
    [counterCartItems],
  );

  const latestPinForLocation = useMemo(
    () => pinRequests.find((r) => r.location === location) ?? null,
    [pinRequests, location],
  );

  const handleRequestPin = () => {
    setPinError(null);
    const existingPending = pinRequests.find(
      (r) => r.location === location && r.status === 'pending',
    );
    if (existingPending) {
      showToast(`PIN request for ${location} is already waiting for the Waiter.`);
      return;
    }
    const generatedPin = String(1000 + Math.floor(Math.random() * 8999));
    const req: SandboxPinRequest = {
      id: `pin-${Date.now()}`,
      location,
      channel: location === 'R204' ? 'room' : 'table',
      pin: generatedPin,
      status: 'pending',
      requestedAt: nowLabel(),
    };
    setPinRequests((prev) => [req, ...prev.filter((r) => r.location !== location)]);
    showToast(`PIN requested for ${location}. Open the Waiter tab to approve it.`);
  };

  const handleVerifyPin = () => {
    const trimmed = pinInput.trim();
    if (!latestPinForLocation) {
      setPinError('Request a PIN first or use Skip PIN Demo.');
      return;
    }
    if (latestPinForLocation.status === 'denied') {
      setPinError('Request was denied by waiter. Please request a new PIN.');
      return;
    }
    if (trimmed === latestPinForLocation.pin && latestPinForLocation.status === 'approved') {
      setUnlockedLocations((prev) => ({ ...prev, [location]: true }));
      setPinError(null);
      setPinInput('');
      showToast(`${location} unlocked! You can place orders now.`);
      return;
    }
    if (latestPinForLocation.status === 'pending') {
      setPinError('Still waiting for Waiter approval. Switch to the Waiter tab.');
      return;
    }
    setPinError(`Enter the approved PIN (${latestPinForLocation.pin}) to unlock.`);
  };

  const handleSkipPin = () => {
    setUnlockedLocations((prev) => ({ ...prev, [location]: true }));
    setPinError(null);
    showToast(`PIN skipped for demo — ${location} is ready to order.`);
  };

  const handlePlaceGuestOrder = () => {
    if (cartItems.length === 0) return;
    const subtotal = cartSubtotal;
    const newOrder: SandboxOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `#HB-${orderSeq}`,
      location,
      channel: location === 'R204' ? 'room' : 'table',
      items: cartItems.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      note: orderNote.trim(),
      status: 'received',
      createdAt: 'Just now',
      billed: false,
      ...makeTotals(subtotal),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setOrderSeq((n) => n + 1);
    setCart({});
    setOrderNote('');
    showToast(`Order ${newOrder.orderNumber} sent straight to Kitchen KDS.`);
  };

  const handleServiceCall = (type: 'waiter' | 'bill') => {
    const existing = calls.find(
      (c) => c.location === location && c.type === type && c.status === 'open',
    );
    if (existing) {
      showToast(
        type === 'bill'
          ? `Bill request for ${location} is already open.`
          : `Waiter has already been called to ${location}.`,
      );
      return;
    }
    const call: SandboxServiceCall = {
      id: `call-${Date.now()}`,
      location,
      channel: location === 'R204' ? 'room' : 'table',
      type,
      status: 'open',
      createdAt: nowLabel(),
    };
    setCalls((prev) => [call, ...prev]);
    showToast(
      type === 'bill'
        ? `Bill requested for ${location}. Check Waiter or Cashier tab.`
        : `Waiter called to ${location}. Check the Waiter tab.`,
    );
  };

  const handlePinDecision = (id: string, decision: 'approved' | 'denied') => {
    setPinRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: decision } : r)));
    const target = pinRequests.find((r) => r.id === id);
    if (target) {
      showToast(
        decision === 'approved'
          ? `Approved ${target.location} PIN ${target.pin}. Guest can now unlock.`
          : `Denied PIN request for ${target.location}.`,
      );
    }
  };

  const handleResolveCall = (id: string) => {
    setCalls((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'resolved' } : c)));
    showToast('Service call marked resolved.');
  };

  const handleAdvanceOrder = (id: string, nextStatus: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)));
    showToast(`Order moved to ${STATUS_LABEL[nextStatus]}.`);
  };

  const handleSettleLocation = (targetLocation: string, method: PaymentMethod) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.location === targetLocation && !o.billed
          ? { ...o, billed: true, status: 'served', paymentMethod: method }
          : o,
      ),
    );
    setCalls((prev) =>
      prev.map((c) =>
        c.location === targetLocation && c.type === 'bill' && c.status === 'open'
          ? { ...c, status: 'resolved' }
          : c,
      ),
    );
    showToast(`Settled ${targetLocation} bill via ${method.toUpperCase()}.`);
  };

  const handleCreateCounterOrder = (settleNow: boolean) => {
    if (counterCartItems.length === 0) return;
    const newOrder: SandboxOrder = {
      id: `ord-cnt-${Date.now()}`,
      orderNumber: `#HB-${orderSeq}`,
      location: 'Counter',
      channel: 'counter',
      items: counterCartItems.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      note: counterNote.trim(),
      status: 'received',
      createdAt: 'Just now',
      billed: settleNow,
      ...(settleNow ? { paymentMethod: counterPayMethod } : {}),
      ...makeTotals(counterSubtotal),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setOrderSeq((n) => n + 1);
    setCounterCart({});
    setCounterNote('');
    showToast(
      settleNow
        ? `Counter order ${newOrder.orderNumber} paid (${counterPayMethod.toUpperCase()}) & sent to Kitchen.`
        : `Counter order ${newOrder.orderNumber} sent to Kitchen.`,
    );
  };

  const handleToggleSoldOut = (itemId: string) => {
    setMenu((prev) => prev.map((m) => (m.id === itemId ? { ...m, soldOut: !m.soldOut } : m)));
  };

  const kdsFilteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === 'served') return false;
      if (kdsChannel !== 'all' && o.channel !== kdsChannel) return false;
      return true;
    });
  }, [orders, kdsChannel]);

  // Admin KPIs
  const totalRevenue = useMemo(
    () => orders.filter((o) => o.billed).reduce((acc, o) => acc + o.total, 0),
    [orders],
  );
  const openRevenue = useMemo(
    () => orders.filter((o) => !o.billed).reduce((acc, o) => acc + o.total, 0),
    [orders],
  );
  const soldOutCount = useMemo(() => menu.filter((m) => m.soldOut).length, [menu]);
  const avgTicket = orders.length > 0 ? (totalRevenue + openRevenue) / orders.length : 0;

  const isUnlocked = unlockedLocations[location];

  const tabs: Array<{
    id: SandboxRoleTab;
    label: string;
    shortLabel: string;
    icon: typeof Smartphone;
    badge: number;
  }> = [
    { id: 'guest', label: 'Guest', shortLabel: 'Guest', icon: Smartphone, badge: 0 },
    { id: 'waiter', label: 'Waiter', shortLabel: 'Waiter', icon: Bell, badge: waiterBadge },
    { id: 'kitchen', label: 'Kitchen KDS', shortLabel: 'KDS', icon: ChefHat, badge: kitchenBadge },
    { id: 'cashier', label: 'Cashier POS', shortLabel: 'POS', icon: Wallet, badge: cashierBadge },
    { id: 'admin', label: 'Admin', shortLabel: 'Admin', icon: LayoutDashboard, badge: soldOutCount },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F2F7] dark:bg-[#050508] text-slate-900 dark:text-zinc-100">
      {/* Browser-Tabbed Sandbox Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/8 dark:border-white/10 bg-white/90 dark:bg-[#0F1016]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-2.5 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="h-9 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ios-press"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold tracking-tight truncate">
                    Harborview Bistro &amp; Suites
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider shrink-0 whitespace-nowrap">
                    <Sparkles className="w-2.5 h-2.5" />
                    Public Sandbox
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate hidden sm:block">
                  100% client-side simulation — zero network calls, zero login, safe to click anything
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setWelcomeOpen(true)}
                className="h-9 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold hidden sm:inline-flex items-center gap-1.5 cursor-pointer ios-press"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#007AFF]" />
                Guide
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-9 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ios-press"
                title="Reset sandbox to initial data"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <ThemeSwitch theme={theme} onToggle={onToggleTheme} compact />
            </div>
          </div>

          {/* All 5 Role Tabs Pinned Open */}
          <nav
            aria-label="Sandbox role views"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-9 px-3.5 rounded-t-xl rounded-b-md border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ios-press ${
                    isActive
                      ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm'
                      : 'bg-slate-100/80 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-black/5 dark:border-white/10 hover:bg-slate-200/80 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  {tab.badge > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold tabular-nums leading-none ${
                        isActive ? 'bg-[#FF3B30] text-white' : 'bg-[#FF3B30] text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-5 sm:py-6">
        {/* GUEST VIEW */}
        {activeTab === 'guest' && (
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-5">
              {/* Guest Location Toggle & Actions */}
              <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#007AFF]">
                      Guest QR Menu
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                      {location === 'T04' ? 'Table T04 · Courtyard' : 'Suite R204 · Ocean View'}
                    </h2>
                  </div>

                  <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-zinc-900 border border-black/5 dark:border-white/10">
                    {(['T04', 'R204'] as LocationCode[]).map((loc) => {
                      const active = location === loc;
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => {
                            setLocation(loc);
                            setPinError(null);
                          }}
                          className={`h-8 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            active
                              ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {loc === 'T04' ? (
                            <UtensilsCrossed className="w-3.5 h-3.5" />
                          ) : (
                            <BedDouble className="w-3.5 h-3.5" />
                          )}
                          {loc}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Service Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleServiceCall('waiter')}
                    className="h-9 px-3.5 rounded-full bg-amber-500/12 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ios-press"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Call Waiter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleServiceCall('bill')}
                    className="h-9 px-3.5 rounded-full bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ios-press"
                  >
                    <ReceiptText className="w-3.5 h-3.5" />
                    Request Bill
                  </button>
                  <span
                    className={`ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      isUnlocked
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {isUnlocked ? 'Ordering Unlocked' : 'PIN Locked'}
                  </span>
                </div>

                {/* PIN Gate */}
                {!isUnlocked && (
                  <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/80 border border-black/6 dark:border-white/10 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">Waiter-Verified Table PIN</p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          Request a one-time PIN, approve it in the Waiter tab, or skip for instant demo.
                        </p>
                      </div>
                      {latestPinForLocation && (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            latestPinForLocation.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : latestPinForLocation.status === 'denied'
                                ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {latestPinForLocation.status === 'approved'
                            ? `Approved · PIN ${latestPinForLocation.pin}`
                            : latestPinForLocation.status === 'denied'
                              ? 'Denied'
                              : 'Pending Waiter Approval'}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={handleRequestPin}
                        className="h-10 px-4 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer ios-press whitespace-nowrap"
                      >
                        Request PIN
                      </button>
                      <button
                        type="button"
                        onClick={handleSkipPin}
                        className="h-10 px-4 rounded-xl bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 border border-black/10 dark:border-white/10 text-xs font-semibold cursor-pointer ios-press whitespace-nowrap"
                      >
                        Skip PIN Demo
                      </button>
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="4-digit PIN"
                          className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-black/12 dark:border-white/15 bg-white dark:bg-zinc-950 text-xs font-mono tracking-widest"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyPin}
                          className="h-10 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer ios-press whitespace-nowrap"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                    {pinError && (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">{pinError}</p>
                    )}
                  </div>
                )}
              </section>

              {/* Category Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      category === cat
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-black'
                        : 'bg-white dark:bg-[#14151C] text-slate-600 dark:text-zinc-300 border border-black/6 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu Cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                {filteredMenu.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl overflow-hidden bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 flex flex-col shadow-xs ${
                        item.soldOut ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-slate-200 dark:bg-zinc-800">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-semibold">
                          {item.category}
                        </span>
                        {item.soldOut && (
                          <span className="absolute inset-0 bg-black/55 flex items-center justify-center">
                            <span className="px-3 py-1 rounded-full bg-[#FF3B30] text-white text-xs font-bold uppercase tracking-wider">
                              Sold Out
                            </span>
                          </span>
                        )}
                      </div>
                      <div className="p-4 flex-1 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold leading-snug">{item.name}</h3>
                          <span className="text-xs font-bold text-[#007AFF] whitespace-nowrap">
                            {formatLkr(item.price)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed flex-1">
                          {item.description}
                        </p>
                        <div className="pt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                            ~{item.prepMinutes} min
                          </span>
                          {qty === 0 ? (
                            <button
                              type="button"
                              disabled={item.soldOut}
                              onClick={() => setCart((prev) => ({ ...prev, [item.id]: 1 }))}
                              className="h-8 px-3.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] disabled:bg-slate-300 dark:disabled:bg-zinc-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed ios-press"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-zinc-800 p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setCart((prev) => ({
                                    ...prev,
                                    [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1),
                                  }))
                                }
                                className="w-6 h-6 rounded-full bg-white dark:bg-zinc-700 inline-flex items-center justify-center cursor-pointer"
                                aria-label={`Remove one ${item.name}`}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold tabular-nums min-w-[16px] text-center">
                                {qty}
                              </span>
                              <button
                                type="button"
                                disabled={item.soldOut}
                                onClick={() =>
                                  setCart((prev) => ({
                                    ...prev,
                                    [item.id]: (prev[item.id] ?? 0) + 1,
                                  }))
                                }
                                className="w-6 h-6 rounded-full bg-[#007AFF] text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
                                aria-label={`Add one more ${item.name}`}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right Sidebar: Cart + Live Tracker */}
            <aside className="lg:col-span-4 space-y-4">
              <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold inline-flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#007AFF]" />
                    Your Order ({location})
                  </h3>
                  <CountBubble count={cartItems.reduce((a, r) => a + r.qty, 0)} tone="blue" />
                </div>

                {cartItems.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-zinc-400 py-4 text-center">
                    Tap &ldquo;Add&rdquo; on any dish to start your simulated order.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {cartItems.map(({ item, qty }) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium">
                          {qty}× {item.name}
                        </span>
                        <span className="font-semibold tabular-nums shrink-0">
                          {formatLkr(item.price * qty)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-black/6 dark:border-white/10 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatLkr(cartSubtotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                        <span>Service Charge (10%)</span>
                        <span className="tabular-nums">
                          {formatLkr(Math.round(cartSubtotal * SERVICE_CHARGE_RATE))}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-sm pt-1">
                        <span>Total</span>
                        <span className="tabular-nums">
                          {formatLkr(makeTotals(cartSubtotal).total)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <textarea
                  rows={2}
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Kitchen note (e.g., less spicy, no onions)..."
                  className="w-full rounded-xl border border-black/10 dark:border-white/12 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs resize-none"
                />

                <button
                  type="button"
                  disabled={!isUnlocked || cartItems.length === 0}
                  onClick={handlePlaceGuestOrder}
                  className="w-full h-11 rounded-full bg-[#007AFF] hover:bg-[#0066D6] disabled:bg-slate-300 dark:disabled:bg-zinc-800 disabled:text-slate-500 dark:disabled:text-zinc-500 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed ios-press"
                >
                  {isUnlocked ? 'Place Order' : 'Unlock PIN to Place Order'}
                </button>
              </section>

              {/* Live Order Tracker */}
              <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Live Tracker · {location}</h3>
                  <CountBubble count={guestActiveOrders.length} tone="green" />
                </div>
                {guestActiveOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    No active orders for {location} yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {guestActiveOrders.map((o) => {
                      const steps: OrderStatus[] = ['received', 'preparing', 'ready', 'served'];
                      const activeIdx = steps.indexOf(o.status);
                      return (
                        <div
                          key={o.id}
                          className="rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-black/5 dark:border-white/10 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold">{o.orderNumber}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_STYLE[o.status]}`}
                            >
                              {STATUS_LABEL[o.status]}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {o.items.map((it) => `${it.qty}× ${it.name}`).join(', ')}
                          </div>
                          <div className="grid grid-cols-4 gap-1 pt-1">
                            {steps.map((s, idx) => (
                              <div
                                key={s}
                                className={`h-1.5 rounded-full ${
                                  idx <= activeIdx ? 'bg-[#007AFF]' : 'bg-slate-200 dark:bg-zinc-700'
                                }`}
                                title={STATUS_LABEL[s]}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </aside>
          </div>
        )}

        {/* WAITER VIEW */}
        {activeTab === 'waiter' && (
          <div className="grid lg:grid-cols-3 gap-5">
            {/* Pending PINs */}
            <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#007AFF]" />
                  PIN Requests
                </h2>
                <CountBubble count={pendingPins.length} tone="red" />
              </div>
              {pendingPins.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-6 text-center">
                  No pending PIN requests.
                </p>
              ) : (
                pendingPins.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl bg-slate-50 dark:bg-zinc-900 border border-black/6 dark:border-white/10 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{req.location}</span>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-300">
                        PIN {req.pin}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Requested {req.requestedAt} · {req.channel === 'room' ? 'Hotel Room' : 'Dining Table'}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePinDecision(req.id, 'approved')}
                        className="flex-1 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ios-press"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePinDecision(req.id, 'denied')}
                        className="flex-1 h-9 rounded-xl bg-red-500/12 hover:bg-red-500/20 text-red-700 dark:text-red-300 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ios-press"
                      >
                        <X className="w-3.5 h-3.5" />
                        Deny
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Service Calls */}
            <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold inline-flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  Service Calls
                </h2>
                <CountBubble count={openCalls.length} tone="amber" />
              </div>
              {openCalls.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-6 text-center">
                  All table &amp; room calls are cleared.
                </p>
              ) : (
                openCalls.map((call) => (
                  <div
                    key={call.id}
                    className="rounded-xl bg-amber-500/8 dark:bg-amber-500/10 border border-amber-500/25 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{call.location}</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300">
                        {call.type === 'bill' ? 'Request Bill' : 'Call Waiter'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Opened {call.createdAt}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleResolveCall(call.id)}
                      className="w-full h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve Call
                    </button>
                  </div>
                ))
              )}
            </section>

            {/* Ready to Serve */}
            <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold inline-flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-emerald-500" />
                  Ready to Serve
                </h2>
                <CountBubble count={readyOrders.length} tone="green" />
              </div>
              {readyOrders.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-6 text-center">
                  No orders waiting at the pass right now.
                </p>
              ) : (
                readyOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl bg-emerald-500/8 dark:bg-emerald-500/10 border border-emerald-500/25 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">
                        {o.location} · {o.orderNumber}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Ready
                      </span>
                    </div>
                    <ul className="text-xs text-slate-600 dark:text-zinc-300 space-y-0.5">
                      {o.items.map((it) => (
                        <li key={it.itemId}>
                          {it.qty}× {it.name}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => handleAdvanceOrder(o.id, 'served')}
                      className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer ios-press"
                    >
                      Mark Served
                    </button>
                  </div>
                ))
              )}
            </section>
          </div>
        )}

        {/* KITCHEN KDS VIEW */}
        {activeTab === 'kitchen' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight">Kitchen Display System (KDS)</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Move tickets through Received → Preparing → Ready.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-white dark:bg-[#14151C] border border-black/8 dark:border-white/10">
                {(
                  [
                    { id: 'all', label: 'All Channels' },
                    { id: 'table', label: 'Tables' },
                    { id: 'room', label: 'Rooms' },
                    { id: 'counter', label: 'Counter' },
                  ] as const
                ).map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setKdsChannel(ch.id)}
                    className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      kdsChannel === ch.id
                        ? 'bg-[#007AFF] text-white'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>

            {kdsFilteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
                All kitchen tickets for this filter are clear!
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {kdsFilteredOrders.map((o) => (
                  <article
                    key={o.id}
                    className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/8 dark:border-white/10 p-4 flex flex-col gap-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold">{o.location}</span>
                        <span className="text-xs text-slate-400 dark:text-zinc-500 ml-2">
                          {o.orderNumber}
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 capitalize">
                          {o.channel} · {o.createdAt}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_STYLE[o.status]}`}
                      >
                        {STATUS_LABEL[o.status]}
                      </span>
                    </div>

                    <ul className="space-y-1 text-xs flex-1 border-t border-black/6 dark:border-white/10 pt-2.5">
                      {o.items.map((it) => (
                        <li key={it.itemId} className="font-medium">
                          {it.qty}× {it.name}
                        </li>
                      ))}
                    </ul>

                    {o.note && (
                      <p className="text-[11px] rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 px-2.5 py-1.5">
                        Note: {o.note}
                      </p>
                    )}

                    <div className="pt-1">
                      {o.status === 'received' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceOrder(o.id, 'preparing')}
                          className="w-full h-10 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer ios-press"
                        >
                          Start Preparing
                        </button>
                      )}
                      {o.status === 'preparing' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceOrder(o.id, 'ready')}
                          className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer ios-press"
                        >
                          Mark Ready
                        </button>
                      )}
                      {o.status === 'ready' && (
                        <div className="w-full h-10 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center">
                          Waiting for Waiter pickup
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CASHIER POS VIEW */}
        {activeTab === 'cashier' && (
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* Open Bills */}
            <section className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-tight">Open Bills (10% Service Charge)</h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Settle guest or counter tabs via Cash, Card, or QR.
                  </p>
                </div>
                <CountBubble count={openBillGroups.length} tone="blue" />
              </div>

              {openBillGroups.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                  All open bills are settled!
                </div>
              ) : (
                <div className="space-y-4">
                  {openBillGroups.map((group) => (
                    <div
                      key={group.location}
                      className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/8 dark:border-white/10 p-4 sm:p-5 space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold">{group.location}</h3>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 capitalize">
                            {group.channel} · {group.orders.length} ticket{group.orders.length === 1 ? '' : 's'}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-[#007AFF] tabular-nums">
                          {formatLkr(group.total)}
                        </span>
                      </div>

                      <div className="border-t border-black/6 dark:border-white/10 pt-2.5 space-y-1.5 text-xs">
                        {group.orders.map((o) => (
                          <div key={o.id} className="flex justify-between text-slate-600 dark:text-zinc-300">
                            <span>
                              {o.orderNumber} · {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                            </span>
                            <span className="tabular-nums shrink-0 ml-2">{formatLkr(o.subtotal)}</span>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-dashed border-black/10 dark:border-white/10 flex justify-between text-slate-500 dark:text-zinc-400">
                          <span>Service Charge (10%)</span>
                          <span className="tabular-nums">{formatLkr(group.serviceCharge)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSettleLocation(group.location, 'cash')}
                          className="h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
                        >
                          <Banknote className="w-3.5 h-3.5" />
                          Cash
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSettleLocation(group.location, 'card')}
                          className="h-10 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Card
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSettleLocation(group.location, 'qr')}
                          className="h-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ios-press"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          QR
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Walk-in Counter Order Builder */}
            <aside className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#14151C] border border-black/8 dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[#007AFF]" />
                <h3 className="text-sm font-bold">Walk-In Counter Order Builder</h3>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {menu.map((item) => {
                  const qty = counterCart[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border border-black/6 dark:border-white/10 ${
                        item.soldOut ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {formatLkr(item.price)}
                          {item.soldOut ? ' · Sold Out' : ''}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={qty === 0}
                          onClick={() =>
                            setCounterCart((prev) => ({
                              ...prev,
                              [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1),
                            }))
                          }
                          className="w-7 h-7 rounded-full bg-slate-100 dark:bg-zinc-800 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold tabular-nums min-w-[16px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={item.soldOut}
                          onClick={() =>
                            setCounterCart((prev) => ({
                              ...prev,
                              [item.id]: (prev[item.id] ?? 0) + 1,
                            }))
                          }
                          className="w-7 h-7 rounded-full bg-[#007AFF] text-white inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <input
                type="text"
                value={counterNote}
                onChange={(e) => setCounterNote(e.target.value)}
                placeholder="Takeaway / counter note..."
                className="w-full h-9 px-3 rounded-xl border border-black/10 dark:border-white/12 bg-slate-50 dark:bg-zinc-950 text-xs"
              />

              <div className="flex items-center gap-1.5">
                {(['cash', 'card', 'qr'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCounterPayMethod(m)}
                    className={`flex-1 h-8 rounded-lg text-[11px] font-bold uppercase cursor-pointer border ${
                      counterPayMethod === m
                        ? 'bg-[#007AFF] text-white border-[#007AFF]'
                        : 'bg-slate-50 dark:bg-zinc-900 border-black/8 dark:border-white/10 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="text-xs space-y-1 pt-2 border-t border-black/6 dark:border-white/10">
                <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                  <span>Subtotal + 10% Service</span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatLkr(makeTotals(counterSubtotal).total)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={counterCartItems.length === 0}
                  onClick={() => handleCreateCounterOrder(false)}
                  className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-40 text-xs font-semibold cursor-pointer ios-press"
                >
                  Open Tab
                </button>
                <button
                  type="button"
                  disabled={counterCartItems.length === 0}
                  onClick={() => handleCreateCounterOrder(true)}
                  className="h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer ios-press"
                >
                  Pay &amp; Fire
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ADMIN VIEW */}
        {activeTab === 'admin' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  Settled Revenue
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatLkr(totalRevenue)}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  Open Tab Value
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1 text-[#007AFF] tabular-nums">
                  {formatLkr(openRevenue)}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  Total Orders
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">{orders.length}</p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  Avg Ticket Size
                </p>
                <p className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">
                  {formatLkr(avgTicket)}
                </p>
              </div>
            </div>

            <section className="rounded-2xl bg-white dark:bg-[#14151C] border border-black/6 dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">Live Menu Availability</h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Toggle Sold Out to instantly disable ordering in Guest Menu &amp; Counter POS.
                  </p>
                </div>
                {soldOutCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/12 text-red-700 dark:text-red-300 text-xs font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {soldOutCount} Sold Out
                  </span>
                )}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {menu.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-black/8 dark:border-white/10 p-3 flex items-center gap-3 bg-slate-50/70 dark:bg-zinc-900/60"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {formatLkr(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSoldOut(item.id)}
                      className={`h-8 px-3 rounded-full text-[11px] font-bold cursor-pointer shrink-0 transition-colors ${
                        item.soldOut
                          ? 'bg-[#FF3B30] text-white'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                      }`}
                    >
                      {item.soldOut ? 'Sold Out' : 'In Stock'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900/95 dark:bg-white/95 text-white dark:text-black text-xs font-semibold shadow-xl backdrop-blur-md whitespace-nowrap max-w-[92vw] truncate"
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
        dark={theme === 'dark'}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#007AFF]/15 text-[#007AFF] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold">Welcome to Live Sandbox</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Harborview Bistro &amp; Suites (Interactive Demo)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseWelcome}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 inline-flex items-center justify-center cursor-pointer"
              aria-label="Close welcome guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
            Explore all five hospitality roles side by side in your browser. Every order, PIN approval, service call, bill settlement, and Sold Out toggle updates live in memory with zero login and zero connection to real store data.
          </p>

          <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-200">
            <li className="flex items-center gap-2">
              <Smartphone className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
              <span><strong>Guest:</strong> Switch T04/R204, unlock PIN (or Skip), place orders.</span>
            </li>
            <li className="flex items-center gap-2">
              <Bell className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span><strong>Waiter:</strong> Approve PINs, clear calls, mark ready orders served.</span>
            </li>
            <li className="flex items-center gap-2">
              <ChefHat className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span><strong>Kitchen KDS:</strong> Filter channels and advance tickets to Ready.</span>
            </li>
            <li className="flex items-center gap-2">
              <Wallet className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span><strong>Cashier POS:</strong> Settle bills (+10% service) or ring walk-ins.</span>
            </li>
            <li className="flex items-center gap-2">
              <LayoutDashboard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span><strong>Admin:</strong> Watch live KPIs and toggle Sold Out items.</span>
            </li>
          </ul>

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
