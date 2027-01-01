import dishLatte from '../assets/images/dish_ceylon_iced_latte_1796923876536.jpg';
import dishHoppers from '../assets/images/dish_hoppers_egg_1796924108253.jpg';
import dishKottu from '../assets/images/dish_kottu_roti_1796923873998.jpg';
import dishMojito from '../assets/images/dish_passion_mojito_1796923882628.jpg';
import dishPolRoti from '../assets/images/dish_pol_roti_brunch_1796924156435.jpg';
import dishWattalapam from '../assets/images/dish_wattalapam_cake_1796923887130.jpg';
import { calculateFinalBill } from '../shared/orderLogic';
import type {
  AuthSession,
  CafeTable,
  CashShiftRecord,
  Category,
  DailyZReport,
  GuestFeedback,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Restaurant,
  ServiceLocationType,
  StaffUser,
  TableAccessRequest,
  TableRequest,
  TableRequestType,
  TableSession,
  ZReportSnapshot,
} from '../shared/types';
import {
  ApiError,
  emitSandboxWsEvent,
  setSandboxApiInterceptor,
  setSandboxSocketMode,
  type SandboxApiInterceptor,
} from './api';

const REST_ID = 'sandbox-harborview';
export const SANDBOX_RESTAURANT_SLUG = 'harborview-bistro';
export const SANDBOX_AUTH_TOKEN = 'public-sandbox-local-token';

interface SandboxDb {
  restaurant: Restaurant;
  categories: Category[];
  menuItems: MenuItem[];
  tables: CafeTable[];
  staff: StaffUser[];
  orders: Order[];
  tableSessions: TableSession[];
  tableAccessRequests: TableAccessRequest[];
  tableRequests: TableRequest[];
  feedbacks: GuestFeedback[];
  cashShifts: CashShiftRecord[];
  zReportSnapshots: ZReportSnapshot[];
  orderSeq: number;
}

function isoAgo(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

function makeOrderItem(
  menuItem: MenuItem | undefined,
  fallbackId: string,
  fallbackName: string,
  unitPrice: number,
  quantity: number,
  notes = '',
): OrderItem {
  const qty = Math.max(1, quantity);
  return {
    id: `oi-${fallbackId}-${Math.random().toString(36).slice(2, 7)}`,
    menuItemId: menuItem?.id ?? fallbackId,
    name: menuItem?.name ?? fallbackName,
    nameSi: menuItem?.nameSi ?? fallbackName,
    unitPrice: menuItem?.price ?? unitPrice,
    quantity: qty,
    selectedOptions: [],
    notes,
    lineTotal: (menuItem?.price ?? unitPrice) * qty,
  };
}

function createInitialDb(): SandboxDb {
  const createdAt = isoAgo(60 * 24 * 12);
  const restaurant: Restaurant = {
    id: REST_ID,
    slug: SANDBOX_RESTAURANT_SLUG,
    name: 'Harborview Bistro & Suites',
    nameSi: 'හාබර්වීව් බිස්ට්‍රෝ & සූට්ස්',
    tagline: 'Oceanfront Dining & Boutique Suites · Interactive Sandbox',
    address: '14 Lighthouse Promenade, Galle Fort',
    contactPhone: '+94 91 224 0000',
    contactEmail: 'hello@harborview-sandbox.local',
    openingHours: '07:00 AM – 11:00 PM',
    logoColor: '#007AFF',
    logoInitials: 'HB',
    isOpen: true,
    isActive: true,
    onboardingCompleted: true,
    trialStartsAt: createdAt,
    trialEndsAt: new Date(Date.now() + 30 * 86_400_000).toISOString(),
    isFullAccess: true,
    planName: 'Public Sandbox',
    provisionedServiceMode: 'tables_rooms',
    activeServiceMode: 'tables_rooms',
    wifiSsid: 'Harborview_Guest',
    wifiPassword: 'demo-wifi-password',
    gamesEnabled: true,
    reservationsEnabled: true,
    billingConfig: {
      serviceChargePercent: 10,
      vatPercent: 0,
      applyServiceChargeToRooms: true,
      allowWaiterBillSettle: true,
      allowCashierBillSettle: true,
    },
    printerConfig: {
      enabled: false,
      mode: 'browser',
      paperWidth: '80mm',
      bridgeUrl: '',
    },
    createdAt,
  };

  const categories: Category[] = [
    { id: 'cat-mains', restaurantId: REST_ID, name: 'Signature Mains', nameSi: 'ප්‍රධාන ආහාර', sortOrder: 1 },
    { id: 'cat-brunch', restaurantId: REST_ID, name: 'Brunch & Hoppers', nameSi: 'ආප්ප සහ උදෑසන', sortOrder: 2 },
    { id: 'cat-drinks', restaurantId: REST_ID, name: 'Cold Drinks', nameSi: 'සිසිල් බීම', sortOrder: 3 },
    { id: 'cat-dessert', restaurantId: REST_ID, name: 'Desserts', nameSi: 'අතුරුපස', sortOrder: 4 },
  ];

  const menuItems: MenuItem[] = [
    {
      id: 'item-kottu',
      restaurantId: REST_ID,
      categoryId: 'cat-mains',
      name: 'Chicken Kottu Roti',
      nameSi: 'චිකන් කොත්තු රොටි',
      description: 'Chopped godamba roti wok-tossed with spiced roast chicken, egg & gravy.',
      descriptionSi: 'රසවත් කුකුළු මස්, බිත්තර සහ හොදි සමඟ කොත්තු රොටි.',
      price: 1850,
      imageUrl: dishKottu,
      soldOut: false,
      prepMinutes: 12,
      featured: true,
      dietaryTags: ['Chef Special'],
      optionGroups: [],
    },
    {
      id: 'item-hoppers',
      restaurantId: REST_ID,
      categoryId: 'cat-brunch',
      name: 'Egg Hoppers Trio',
      nameSi: 'බිත්තර ආප්ප 3',
      description: 'Crisp fermented rice bowls served with lunu miris & fresh coconut sambol.',
      descriptionSi: 'ලුණුමිරිස් සහ පොල් සම්බෝල සමඟ බිත්තර ආප්ප.',
      price: 1250,
      imageUrl: dishHoppers,
      soldOut: false,
      prepMinutes: 9,
      featured: true,
      dietaryTags: ['Gluten Free'],
      optionGroups: [],
    },
    {
      id: 'item-pol-roti',
      restaurantId: REST_ID,
      categoryId: 'cat-brunch',
      name: 'Pol Roti Brunch Board',
      nameSi: 'පොල් රොටි ප්ලැටර්',
      description: 'Warm coconut flatbread with creamy dhal curry, sambol & grilled chicken.',
      descriptionSi: 'පරිප්පු හොදි, සම්බෝල සහ ග්‍රිල් චිකන් සමඟ පොල් රොටි.',
      price: 1450,
      imageUrl: dishPolRoti,
      soldOut: false,
      prepMinutes: 10,
      dietaryTags: ['Local Favorite'],
      optionGroups: [],
    },
    {
      id: 'item-latte',
      restaurantId: REST_ID,
      categoryId: 'cat-drinks',
      name: 'Ceylon Iced Latte',
      nameSi: 'සිලෝන් අයිස් ලැටේ',
      description: 'Double espresso over chilled milk with a kiss of Ceylon cinnamon & treacle.',
      descriptionSi: 'කුරුඳු සහ කිතුල් පැණි රසැති අයිස් ලැටේ.',
      price: 890,
      imageUrl: dishLatte,
      soldOut: false,
      prepMinutes: 4,
      featured: true,
      dietaryTags: ['Veg'],
      optionGroups: [],
    },
    {
      id: 'item-mojito',
      restaurantId: REST_ID,
      categoryId: 'cat-drinks',
      name: 'Passion Fruit Mojito',
      nameSi: 'පැෂන් මොජිටෝ',
      description: 'Fresh passion pulp, garden mint, lime zest & sparkling soda.',
      descriptionSi: 'නැවුම් පැෂන්, මින්ට් සහ ලෙමන් මොජිටෝ.',
      price: 950,
      imageUrl: dishMojito,
      soldOut: false,
      prepMinutes: 4,
      dietaryTags: ['Vegan', 'Veg'],
      optionGroups: [],
    },
    {
      id: 'item-wattalapam',
      restaurantId: REST_ID,
      categoryId: 'cat-dessert',
      name: 'Wattalapam Cake',
      nameSi: 'වටලප්පන් කේක්',
      description: 'Spiced jaggery coconut custard layered with toasted cashews.',
      descriptionSi: 'කජු සහ කිතුල් හකුරු සමඟ වටලප්පන් කේක්.',
      price: 1100,
      imageUrl: dishWattalapam,
      soldOut: false,
      prepMinutes: 5,
      featured: true,
      dietaryTags: ['Veg'],
      optionGroups: [],
    },
  ];

  const tables: CafeTable[] = [
    {
      id: 'tbl-t04',
      restaurantId: REST_ID,
      locationType: 'table',
      number: 'T04',
      label: 'Courtyard Table',
      seats: 4,
      qrCodeToken: 'sandbox-t04',
      active: true,
    },
    {
      id: 'tbl-t02',
      restaurantId: REST_ID,
      locationType: 'table',
      number: 'T02',
      label: 'Window Booth',
      seats: 2,
      qrCodeToken: 'sandbox-t02',
      active: true,
    },
    {
      id: 'tbl-r204',
      restaurantId: REST_ID,
      locationType: 'room',
      number: 'R204',
      label: 'Ocean View Suite',
      seats: 2,
      roomRateLkr: 18500,
      roomRateUnit: 'per_night',
      qrCodeToken: 'sandbox-r204',
      active: true,
    },
  ];

  const staff: StaffUser[] = [
    {
      id: 'staff-owner',
      restaurantId: REST_ID,
      name: 'Amaya Perera',
      email: 'owner@harborview-sandbox.local',
      role: 'restaurant_owner',
      serviceScope: 'both',
      active: true,
      createdAt,
    },
    {
      id: 'staff-waiter',
      restaurantId: REST_ID,
      name: 'Kavindu Silva',
      email: 'waiter@harborview-sandbox.local',
      role: 'waiter',
      serviceScope: 'both',
      active: true,
      createdAt,
    },
    {
      id: 'staff-kitchen',
      restaurantId: REST_ID,
      name: 'Chef Ruwan',
      email: 'kitchen@harborview-sandbox.local',
      role: 'kitchen',
      serviceScope: 'both',
      active: true,
      createdAt,
    },
    {
      id: 'staff-cashier',
      restaurantId: REST_ID,
      name: 'Nethmi Fernando',
      email: 'cashier@harborview-sandbox.local',
      role: 'cashier',
      serviceScope: 'both',
      active: true,
      createdAt,
    },
  ];

  const sessionT04: TableSession = {
    id: 'sess-t04',
    restaurantId: REST_ID,
    tableId: 'tbl-t04',
    tableNumber: 'T04',
    locationType: 'table',
    code: '4821',
    status: 'active',
    createdAt: isoAgo(18),
    failedAttemptsByDevice: {},
    lockedDeviceIds: [],
    verifiedDeviceIds: ['sandbox-device-seed'],
    isSandbox: true,
  };

  const sessionR204: TableSession = {
    id: 'sess-r204',
    restaurantId: REST_ID,
    tableId: 'tbl-r204',
    tableNumber: 'R204',
    locationType: 'room',
    code: '7190',
    status: 'active',
    createdAt: isoAgo(32),
    failedAttemptsByDevice: {},
    lockedDeviceIds: [],
    verifiedDeviceIds: ['sandbox-device-room'],
    isSandbox: true,
  };

  const o1Items = [
    makeOrderItem(menuItems[0], 'item-kottu', 'Chicken Kottu Roti', 1850, 1),
    makeOrderItem(menuItems[3], 'item-latte', 'Ceylon Iced Latte', 890, 1),
  ];
  const o2Items = [
    makeOrderItem(menuItems[1], 'item-hoppers', 'Egg Hoppers Trio', 1250, 2),
    makeOrderItem(menuItems[4], 'item-mojito', 'Passion Fruit Mojito', 950, 1),
  ];
  const o3Items = [
    makeOrderItem(menuItems[2], 'item-pol-roti', 'Pol Roti Brunch Board', 1450, 1),
    makeOrderItem(menuItems[5], 'item-wattalapam', 'Wattalapam Cake', 1100, 1),
  ];
  const o4Items = [
    makeOrderItem(menuItems[0], 'item-kottu', 'Chicken Kottu Roti', 1850, 1),
    makeOrderItem(menuItems[4], 'item-mojito', 'Passion Fruit Mojito', 950, 1),
  ];

  const orders: Order[] = [
    {
      id: 'ord-sb-101',
      orderNumber: 'HB-101',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'tbl-t04',
      tableNumber: 'T04',
      locationType: 'table',
      orderChannel: 'table_qr',
      status: 'preparing',
      items: o1Items,
      customerNotes: 'Medium spice please',
      subtotal: o1Items.reduce((a, i) => a + i.lineTotal, 0),
      idempotencyKey: 'sb-idem-101',
      isSandbox: true,
      createdAt: isoAgo(7),
      updatedAt: isoAgo(4),
    },
    {
      id: 'ord-sb-102',
      orderNumber: 'HB-102',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'tbl-r204',
      tableNumber: 'R204',
      locationType: 'room',
      orderChannel: 'room_qr',
      status: 'ready',
      items: o2Items,
      customerNotes: 'Extra lunu miris on the side',
      subtotal: o2Items.reduce((a, i) => a + i.lineTotal, 0),
      idempotencyKey: 'sb-idem-102',
      isSandbox: true,
      createdAt: isoAgo(12),
      updatedAt: isoAgo(2),
    },
    {
      id: 'ord-sb-103',
      orderNumber: 'HB-103',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'counter',
      tableNumber: 'Counter',
      locationType: 'table',
      orderChannel: 'counter_takeaway',
      customerName: 'Walk-In Guest',
      status: 'received',
      items: o3Items,
      customerNotes: 'Takeaway box',
      subtotal: o3Items.reduce((a, i) => a + i.lineTotal, 0),
      idempotencyKey: 'sb-idem-103',
      isSandbox: true,
      createdAt: isoAgo(2),
      updatedAt: isoAgo(2),
    },
    {
      id: 'ord-sb-100',
      orderNumber: 'HB-100',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'tbl-t02',
      tableNumber: 'T02',
      locationType: 'table',
      orderChannel: 'table_qr',
      status: 'served',
      items: o4Items,
      customerNotes: '',
      subtotal: o4Items.reduce((a, i) => a + i.lineTotal, 0),
      idempotencyKey: 'sb-idem-100',
      counterSettlement: {
        method: 'card',
        cashAmountLkr: 0,
        cardAmountLkr: 3080,
        totalAmountLkr: 3080,
        settledByName: 'Nethmi Fernando',
        settledAt: isoAgo(25),
      },
      isSandbox: true,
      createdAt: isoAgo(42),
      updatedAt: isoAgo(25),
    },
  ];

  const tableAccessRequests: TableAccessRequest[] = [
    {
      id: 'tar-sb-1',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'tbl-t04',
      tableNumber: 'T04',
      locationType: 'table',
      guestDeviceId: 'sandbox-guest-pending',
      pinCode: '4821',
      status: 'pending',
      isSandbox: true,
      createdAt: isoAgo(1),
    },
  ];

  const tableRequests: TableRequest[] = [
    {
      id: 'tr-sb-1',
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'tbl-r204',
      tableNumber: 'R204',
      locationType: 'room',
      type: 'call_waiter',
      status: 'open',
      isSandbox: true,
      createdAt: isoAgo(3),
    },
  ];

  const feedbacks: GuestFeedback[] = [
    {
      id: 'fb-sb-1',
      restaurantId: REST_ID,
      tableNumber: 'T02',
      message: 'Amazing chicken kottu and super fast table ordering!',
      rating: 5,
      kind: 'review',
      status: 'new',
      createdAt: isoAgo(22),
    },
  ];

  const cashShifts: CashShiftRecord[] = [
    {
      id: 'shift-sb-1',
      restaurantId: REST_ID,
      openedByUserId: 'staff-cashier',
      openedByName: 'Nethmi Fernando',
      openingFloatLkr: 15000,
      status: 'open',
      movements: [],
      openedAt: isoAgo(180),
    },
  ];

  return {
    restaurant,
    categories,
    menuItems,
    tables,
    staff,
    orders,
    tableSessions: [sessionT04, sessionR204],
    tableAccessRequests,
    tableRequests,
    feedbacks,
    cashShifts,
    zReportSnapshots: [],
    orderSeq: 104,
  };
}

let db: SandboxDb = createInitialDb();
const stateListeners = new Set<() => void>();

function notifyStateChange() {
  for (const fn of Array.from(stateListeners)) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
}

export function subscribePublicSandboxState(listener: () => void): () => void {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

export function getPublicSandboxBadges() {
  const pendingPins = db.tableAccessRequests.filter((r) => r.status === 'pending').length;
  const openCalls = db.tableRequests.filter((r) => r.status === 'open').length;
  const readyOrders = db.orders.filter((o) => o.status === 'ready').length;
  const kdsActive = db.orders.filter((o) => o.status === 'received' || o.status === 'preparing').length;
  const openSessions = db.tableSessions.filter((s) => s.status === 'active').length;
  const soldOutCount = db.menuItems.filter((m) => m.soldOut).length;
  return {
    guest: 0,
    waiter: pendingPins + openCalls + readyOrders,
    kitchen: kdsActive,
    cashier: openSessions,
    admin: soldOutCount,
  };
}

export function getPublicSandboxSession(role: StaffUser['role'] = 'restaurant_owner'): AuthSession {
  const user = db.staff.find((s) => s.role === role) ?? db.staff[0];
  return {
    token: SANDBOX_AUTH_TOKEN,
    user: {
      ...user,
      theme: 'light',
      mustChangePassword: false,
    },
    restaurant: db.restaurant,
  };
}

export function getPublicSandboxStaff(role: StaffUser['role']): StaffUser {
  return db.staff.find((s) => s.role === role) ?? db.staff[0];
}

export function resetPublicSandboxStore(): void {
  db = createInitialDb();
  notifyStateChange();
  emitSandboxWsEvent({ type: 'menu:updated', payload: { restaurantId: REST_ID } });
  emitSandboxWsEvent({ type: 'restaurant:updated', payload: { restaurant: db.restaurant } });
}

function buildWorkspaceSnapshot() {
  return {
    restaurant: db.restaurant,
    currentUser: db.staff[0],
    categories: db.categories,
    menuItems: db.menuItems,
    tables: db.tables,
    staff: db.staff,
    orders: [...db.orders],
    tableSessions: [...db.tableSessions],
    tableAccessRequests: [...db.tableAccessRequests],
    tableRequests: [...db.tableRequests],
    feedbacks: [...db.feedbacks],
    cashShifts: [...db.cashShifts],
    adminNotifications: [],
    reservations: [],
    localSyncGuard: null,
  };
}

function buildZReport(): DailyZReport {
  const today = new Date().toISOString().slice(0, 10);
  const nonCancelled = db.orders.filter((o) => o.status !== 'cancelled');
  const cancelled = db.orders.filter((o) => o.status === 'cancelled');
  const grossFoodLkr = nonCancelled.reduce((a, o) => a + o.subtotal, 0);
  const scPct = db.restaurant.billingConfig?.serviceChargePercent ?? 10;
  const serviceChargeLkr = Math.round((grossFoodLkr * scPct) / 100);
  const grandTotalLkr = grossFoodLkr + serviceChargeLkr;
  const cashCollectedLkr = db.orders.reduce(
    (a, o) => a + (o.counterSettlement?.cashAmountLkr ?? 0),
    0,
  );
  const cardCollectedLkr = db.orders.reduce(
    (a, o) => a + (o.counterSettlement?.cardAmountLkr ?? 0),
    0,
  );
  const itemCounts = new Map<string, { name: string; quantity: number; revenueLkr: number }>();
  for (const o of nonCancelled) {
    for (const it of o.items) {
      const prev = itemCounts.get(it.menuItemId) ?? { name: it.name, quantity: 0, revenueLkr: 0 };
      prev.quantity += it.quantity;
      prev.revenueLkr += it.lineTotal;
      itemCounts.set(it.menuItemId, prev);
    }
  }
  return {
    date: today,
    restaurantName: db.restaurant.name,
    totalOrders: nonCancelled.length,
    cancelledOrders: cancelled.length,
    cancelledValueLkr: cancelled.reduce((a, o) => a + o.subtotal, 0),
    grossFoodLkr,
    roomChargesLkr: 0,
    serviceChargeLkr,
    vatLkr: 0,
    grandTotalLkr,
    cashCollectedLkr,
    cardCollectedLkr,
    unsettledOpenLkr: Math.max(0, grandTotalLkr - cashCollectedLkr - cardCollectedLkr),
    settledBillsCount: db.orders.filter((o) => Boolean(o.counterSettlement)).length,
    topItems: Array.from(itemCounts.values()).sort((a, b) => b.revenueLkr - a.revenueLkr),
    shifts: [...db.cashShifts],
  };
}

function normalizeRequestType(raw: unknown): TableRequestType {
  const s = String(raw ?? '');
  if (s === 'request_bill' || s === 'bill') return 'request_bill' as TableRequestType;
  return 'call_waiter';
}

function buildPublicMenuResponse(locationType: ServiceLocationType, deviceId: string) {
  const table =
    locationType === 'room'
      ? db.tables.find((t) => t.number === 'R204') ?? db.tables[0]
      : db.tables.find((t) => t.number === 'T04') ?? db.tables[0];

  const activeSession =
    db.tableSessions.find((s) => s.tableId === table.id && s.status === 'active') ?? null;

  const isVerified = Boolean(
    activeSession &&
      deviceId &&
      activeSession.verifiedDeviceIds.includes(deviceId),
  );

  const pendingReq =
    db.tableAccessRequests.find(
      (r) => r.tableId === table.id && r.status === 'pending',
    ) ?? null;

  const ordersForTable = db.orders.filter(
    (o) => o.tableId === table.id && o.status !== 'served' && o.status !== 'cancelled',
  );

  return {
    restaurant: {
      id: db.restaurant.id,
      slug: db.restaurant.slug,
      name: db.restaurant.name,
      nameSi: db.restaurant.nameSi,
      tagline: db.restaurant.tagline,
      address: db.restaurant.address,
      openingHours: db.restaurant.openingHours,
      logoColor: db.restaurant.logoColor,
      logoInitials: db.restaurant.logoInitials,
      isOpen: db.restaurant.isOpen,
      wifiSsid: db.restaurant.wifiSsid,
      wifiPassword: db.restaurant.wifiPassword,
      gamesEnabled: db.restaurant.gamesEnabled,
      billingConfig: db.restaurant.billingConfig,
      onlinePaymentConfig: { enabled: false, sandbox: true },
    },
    table: {
      id: table.id,
      locationType: table.locationType,
      number: table.number,
      label: table.label,
      seats: table.seats,
      roomRateLkr: table.roomRateLkr,
      roomRateUnit: table.roomRateUnit,
      qrCodeToken: table.qrCodeToken,
    },
    tableSession: {
      hasActiveSession: Boolean(activeSession),
      sessionId: activeSession?.id ?? null,
      verified: isVerified,
      activePin: activeSession?.code ?? null,
      pendingRequestId: pendingReq?.id ?? null,
      pendingRequestStatus: pendingReq?.status ?? null,
      pinCode: pendingReq?.pinCode ?? activeSession?.code ?? null,
      billRequested: db.tableRequests.some(
        (r) => r.tableId === table.id && String(r.type) === 'request_bill' && r.status === 'open',
      ),
    },
    categories: db.categories,
    menuItems: db.menuItems,
    orders: ordersForTable,
    activeRequests: db.tableRequests.filter((r) => r.tableId === table.id && r.status === 'open'),
    isSandbox: true,
  };
}

const sandboxInterceptor: SandboxApiInterceptor = async (rawPath, options) => {
  const method = (options.method ?? 'GET').toUpperCase();
  const [pathOnly, queryString = ''] = rawPath.split('?');
  const params = new URLSearchParams(queryString);
  const body = (options.body ?? {}) as Record<string, unknown>;

  // 1. Guest Menu
  if (pathOnly.startsWith('/api/public/menu/')) {
    const locParam = params.get('locationType');
    const locType: ServiceLocationType = locParam === 'room' ? 'room' : 'table';
    const deviceId = params.get('deviceId') ?? '';
    return buildPublicMenuResponse(locType, deviceId);
  }

  // 2. Workspace Snapshot (Waiter / Kitchen / Cashier / Admin)
  if (pathOnly === '/api/tenant/workspace' && method === 'GET') {
    return buildWorkspaceSnapshot();
  }

  // 3. Guest PIN Request
  if (pathOnly === '/api/public/table-access/request' && method === 'POST') {
    const locType: ServiceLocationType = body.locationType === 'room' ? 'room' : 'table';
    const table =
      db.tables.find((t) =>
        locType === 'room' ? t.number === 'R204' : t.number === 'T04',
      ) ?? db.tables[0];
    const req: TableAccessRequest = {
      id: `tar-${Date.now()}`,
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: table.id,
      tableNumber: table.number,
      locationType: table.locationType,
      guestDeviceId: String(body.deviceId ?? body.guestDeviceId ?? 'sandbox-device'),
      pinCode: String(1000 + Math.floor(Math.random() * 8999)),
      status: 'pending',
      isSandbox: true,
      createdAt: new Date().toISOString(),
    };
    db.tableAccessRequests = [
      req,
      ...db.tableAccessRequests.filter((r) => !(r.tableId === table.id && r.status === 'pending')),
    ];
    notifyStateChange();
    emitSandboxWsEvent({ type: 'table_access:requested', payload: { request: req } });
    return { request: req };
  }

  // 4. Skip PIN Demo
  if (pathOnly === '/api/tenant/sandbox/skip-pin' && method === 'POST') {
    const locType: ServiceLocationType = body.locationType === 'room' ? 'room' : 'table';
    const deviceId = String(body.deviceId ?? body.guestDeviceId ?? 'sandbox-device');
    const table =
      db.tables.find((t) =>
        locType === 'room' ? t.number === 'R204' : t.number === 'T04',
      ) ?? db.tables[0];
    let sess = db.tableSessions.find((s) => s.tableId === table.id && s.status === 'active');
    if (!sess) {
      const created: TableSession = {
        id: `sess-${Date.now()}`,
        restaurantId: REST_ID,
        tableId: table.id,
        tableNumber: table.number,
        locationType: table.locationType,
        code: String(1000 + Math.floor(Math.random() * 8999)),
        status: 'active',
        createdAt: new Date().toISOString(),
        failedAttemptsByDevice: {},
        lockedDeviceIds: [],
        verifiedDeviceIds: [deviceId],
        isSandbox: true,
      };
      db.tableSessions = [created, ...db.tableSessions];
      sess = created;
    } else if (!sess.verifiedDeviceIds.includes(deviceId)) {
      const updated: TableSession = {
        ...sess,
        verifiedDeviceIds: [...sess.verifiedDeviceIds, deviceId],
      };
      db.tableSessions = db.tableSessions.map((s) => (s.id === updated.id ? updated : s));
      sess = updated;
    }
    notifyStateChange();
    emitSandboxWsEvent({ type: 'table_session:updated', payload: { session: sess } });
    return { session: sess, ok: true };
  }

  // 5. Verify PIN
  if (pathOnly === '/api/public/table-access/verify' && method === 'POST') {
    const pin = String(body.pin ?? body.code ?? '').trim();
    const deviceId = String(body.deviceId ?? body.guestDeviceId ?? 'sandbox-device');
    const locType: ServiceLocationType = body.locationType === 'room' ? 'room' : 'table';
    const table =
      db.tables.find((t) =>
        locType === 'room' ? t.number === 'R204' : t.number === 'T04',
      ) ?? db.tables[0];
    const sess = db.tableSessions.find((s) => s.tableId === table.id && s.status === 'active');
    if (!sess || sess.code !== pin) {
      throw new ApiError('Incorrect PIN. Ask the Waiter tab for the active PIN.', 400);
    }
    const updated: TableSession = {
      ...sess,
      verifiedDeviceIds: Array.from(new Set([...sess.verifiedDeviceIds, deviceId])),
    };
    db.tableSessions = db.tableSessions.map((s) => (s.id === sess.id ? updated : s));
    notifyStateChange();
    emitSandboxWsEvent({ type: 'table_session:updated', payload: { session: updated } });
    return { ok: true, session: updated };
  }

  // 6. Waiter Approve / Deny PIN request
  const tarMatch = pathOnly.match(/^\/api\/tenant\/table-access\/([^/]+)\/(approve|deny)$/);
  if (tarMatch && method === 'POST') {
    const reqId = decodeURIComponent(tarMatch[1]);
    const action = tarMatch[2];
    const target = db.tableAccessRequests.find((r) => r.id === reqId);
    if (!target) throw new ApiError('Request not found', 404);
    if (action === 'approve') {
      const approvedPin = target.pinCode || String(1000 + Math.floor(Math.random() * 8999));
      let sess = db.tableSessions.find((s) => s.tableId === target.tableId && s.status === 'active');
      if (!sess) {
        const created: TableSession = {
          id: `sess-${Date.now()}`,
          restaurantId: REST_ID,
          tableId: target.tableId,
          tableNumber: target.tableNumber,
          locationType: target.locationType,
          code: approvedPin,
          status: 'active',
          createdAt: new Date().toISOString(),
          failedAttemptsByDevice: {},
          lockedDeviceIds: [],
          verifiedDeviceIds: [target.guestDeviceId],
          isSandbox: true,
        };
        db.tableSessions = [created, ...db.tableSessions];
        sess = created;
      } else {
        const updated: TableSession = {
          ...sess,
          verifiedDeviceIds: Array.from(new Set([...sess.verifiedDeviceIds, target.guestDeviceId])),
        };
        db.tableSessions = db.tableSessions.map((s) => (s.id === updated.id ? updated : s));
        sess = updated;
      }
      const updatedReq: TableAccessRequest = {
        ...target,
        status: 'approved',
        pinCode: sess.code,
        sessionId: sess.id,
        resolvedAt: new Date().toISOString(),
      };
      db.tableAccessRequests = db.tableAccessRequests.map((r) => (r.id === reqId ? updatedReq : r));
      notifyStateChange();
      emitSandboxWsEvent({
        type: 'table_access:approved',
        payload: { request: updatedReq, sessionId: sess.id, tableId: target.tableId },
      });
      return { request: updatedReq, session: sess };
    } else {
      const updatedReq: TableAccessRequest = {
        ...target,
        status: 'denied',
        resolvedAt: new Date().toISOString(),
      };
      db.tableAccessRequests = db.tableAccessRequests.map((r) => (r.id === reqId ? updatedReq : r));
      notifyStateChange();
      emitSandboxWsEvent({ type: 'table_access:denied', payload: { request: updatedReq } });
      return { request: updatedReq };
    }
  }

  // 7. Guest Place Order
  if (pathOnly === '/api/public/orders' && method === 'POST') {
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items: OrderItem[] = rawItems.map((raw) => {
      const entry = raw as Record<string, unknown>;
      const menuItem = db.menuItems.find((m) => m.id === entry.menuItemId);
      return makeOrderItem(
        menuItem,
        String(entry.menuItemId ?? 'dish'),
        String(entry.name ?? 'Dish'),
        Number(entry.unitPrice ?? 0),
        Number(entry.quantity ?? 1),
        String(entry.notes ?? ''),
      );
    });
    const locType: ServiceLocationType = body.locationType === 'room' ? 'room' : 'table';
    const table =
      db.tables.find((t) =>
        locType === 'room' ? t.number === 'R204' : t.number === 'T04',
      ) ?? db.tables[0];
    const now = new Date().toISOString();
    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `HB-${db.orderSeq++}`,
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: table.id,
      tableNumber: table.number,
      locationType: table.locationType,
      orderChannel: table.locationType === 'room' ? 'room_qr' : 'table_qr',
      status: 'received',
      items,
      customerNotes: String(body.customerNotes ?? body.note ?? ''),
      subtotal: items.reduce((a, i) => a + i.lineTotal, 0),
      idempotencyKey: `sb-idem-${Date.now()}`,
      isSandbox: true,
      createdAt: now,
      updatedAt: now,
    };
    db.orders = [order, ...db.orders];
    notifyStateChange();
    emitSandboxWsEvent({ type: 'order:created', payload: { order } });
    return { order };
  }

  // 8. Counter Quick Order (Cashier)
  if (pathOnly === '/api/tenant/counter-orders' && method === 'POST') {
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items: OrderItem[] = rawItems.map((raw) => {
      const entry = raw as Record<string, unknown>;
      const menuItem = db.menuItems.find((m) => m.id === entry.menuItemId);
      return makeOrderItem(
        menuItem,
        String(entry.menuItemId ?? 'dish'),
        String(entry.name ?? 'Item'),
        Number(entry.unitPrice ?? 0),
        Number(entry.quantity ?? 1),
        String(entry.notes ?? ''),
      );
    });
    const subtotal = items.reduce((a, i) => a + i.lineTotal, 0);
    const now = new Date().toISOString();
    const payMethod = body.paymentMethod as PaymentMethod | undefined;
    const order: Order = {
      id: `ord-cnt-${Date.now()}`,
      orderNumber: `HB-${db.orderSeq++}`,
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: 'counter',
      tableNumber: 'Counter',
      locationType: 'table',
      orderChannel: 'counter_takeaway',
      customerName: String(body.customerName ?? 'Walk-In Guest'),
      status: 'received',
      items,
      customerNotes: String(body.customerNotes ?? body.note ?? ''),
      subtotal,
      idempotencyKey: `sb-cnt-${Date.now()}`,
      ...(payMethod
        ? {
            counterSettlement: {
              method: payMethod,
              cashAmountLkr: payMethod === 'cash' ? subtotal : 0,
              cardAmountLkr: payMethod === 'card' ? subtotal : 0,
              totalAmountLkr: subtotal,
              settledByName: 'Nethmi Fernando',
              settledAt: now,
            },
          }
        : {}),
      isSandbox: true,
      createdAt: now,
      updatedAt: now,
    };
    db.orders = [order, ...db.orders];
    notifyStateChange();
    emitSandboxWsEvent({ type: 'order:created', payload: { order } });
    return { order };
  }

  // 9. Update Order Status (Kitchen / Waiter / Cashier)
  const ordStatusMatch = pathOnly.match(/^\/api\/tenant\/orders\/([^/]+)\/status$/);
  if (ordStatusMatch && (method === 'PATCH' || method === 'POST')) {
    const id = decodeURIComponent(ordStatusMatch[1]);
    const target = db.orders.find((o) => o.id === id);
    if (!target) throw new ApiError('Order not found', 404);
    const updated: Order = {
      ...target,
      ...(body.status ? { status: body.status as OrderStatus } : {}),
      updatedAt: new Date().toISOString(),
    };
    db.orders = db.orders.map((o) => (o.id === id ? updated : o));
    notifyStateChange();
    emitSandboxWsEvent({ type: 'order:updated', payload: { order: updated } });
    return { order: updated };
  }

  // 10. Guest Cancel Order
  const pubOrdCancel = pathOnly.match(/^\/api\/public\/orders\/([^/]+)\/cancel$/);
  if (pubOrdCancel && method === 'POST') {
    const id = decodeURIComponent(pubOrdCancel[1]);
    const target = db.orders.find((o) => o.id === id);
    if (!target) throw new ApiError('Order not found', 404);
    const updated: Order = {
      ...target,
      status: 'cancelled',
      cancelledByRole: 'guest',
      updatedAt: new Date().toISOString(),
    };
    db.orders = db.orders.map((o) => (o.id === id ? updated : o));
    notifyStateChange();
    emitSandboxWsEvent({ type: 'order:updated', payload: { order: updated } });
    return { order: updated };
  }

  // 11. Table Service Request (Call Waiter / Request Bill)
  if (pathOnly === '/api/public/table-requests' && method === 'POST') {
    const locType: ServiceLocationType = body.locationType === 'room' ? 'room' : 'table';
    const table =
      db.tables.find((t) =>
        locType === 'room' ? t.number === 'R204' : t.number === 'T04',
      ) ?? db.tables[0];
    const req: TableRequest = {
      id: `tr-${Date.now()}`,
      restaurantId: REST_ID,
      restaurantSlug: SANDBOX_RESTAURANT_SLUG,
      tableId: table.id,
      tableNumber: table.number,
      locationType: table.locationType,
      type: normalizeRequestType(body.type),
      status: 'open',
      isSandbox: true,
      createdAt: new Date().toISOString(),
    };
    db.tableRequests = [req, ...db.tableRequests];
    notifyStateChange();
    emitSandboxWsEvent({ type: 'table_request:created', payload: { request: req } });
    return { request: req };
  }

  // 12. Acknowledge / Resolve Table Request
  const trResolve = pathOnly.match(/^\/api\/tenant\/table-requests\/([^/]+)(\/resolve|\/acknowledge)?$/);
  if (trResolve && (method === 'PATCH' || method === 'POST')) {
    const id = decodeURIComponent(trResolve[1]);
    const target = db.tableRequests.find((r) => r.id === id);
    if (!target) throw new ApiError('Request not found', 404);
    const updated: TableRequest = {
      ...target,
      status: 'acknowledged',
      acknowledgedAt: new Date().toISOString(),
    };
    db.tableRequests = db.tableRequests.map((r) => (r.id === id ? updated : r));
    notifyStateChange();
    emitSandboxWsEvent({ type: 'table_request:resolved', payload: { request: updated } });
    return { request: updated };
  }

  // 13. Close / Settle Table Session
  const closeSessMatch = pathOnly.match(/^\/api\/tenant\/table-sessions\/([^/]+)\/close$/);
  if (closeSessMatch && method === 'POST') {
    const sid = decodeURIComponent(closeSessMatch[1]);
    const sess = db.tableSessions.find((s) => s.id === sid);
    if (!sess) throw new ApiError('Session not found', 404);
    const methodPay = (body.paymentMethod as PaymentMethod | undefined) ?? 'cash';
    const sessOrders = db.orders.filter(
      (o) => o.tableId === sess.tableId && o.status !== 'cancelled',
    );
    const bill = calculateFinalBill({
      foodSubtotal: sessOrders.reduce((a, o) => a + o.subtotal, 0),
      isRoom: sess.locationType === 'room',
      roomRateLkr: 0,
      roomRateUnit: 'per_night',
      nights: 1,
      serviceChargePercent: db.restaurant.billingConfig?.serviceChargePercent ?? 10,
      vatPercent: db.restaurant.billingConfig?.vatPercent ?? 0,
      applyServiceChargeToRooms: true,
    });
    const now = new Date().toISOString();
    db.orders = db.orders.map((o) =>
      o.tableId === sess.tableId && o.status !== 'cancelled'
        ? { ...o, status: 'served', updatedAt: now }
        : o,
    );
    db.tableSessions = db.tableSessions.map((s) =>
      s.id === sid
        ? {
            ...s,
            status: 'closed',
            closedAt: now,
            settlement: {
              method: methodPay,
              cashAmountLkr: methodPay === 'cash' ? bill.grandTotal : 0,
              cardAmountLkr: methodPay === 'card' ? bill.grandTotal : 0,
              totalAmountLkr: bill.grandTotal,
              settledByName: 'Nethmi Fernando',
              settledAt: now,
            },
          }
        : s,
    );
    db.tableRequests = db.tableRequests.map((r) =>
      r.tableId === sess.tableId && r.status === 'open'
        ? { ...r, status: 'acknowledged', acknowledgedAt: now }
        : r,
    );
    notifyStateChange();
    emitSandboxWsEvent({
      type: 'table_session:closed',
      payload: { sessionId: sid, tableId: sess.tableId, tableNumber: sess.tableNumber },
    });
    return { ok: true, bill };
  }

  // 14. Menu Item Update (Sold Out toggle / edits from Admin)
  const menuItemMatch = pathOnly.match(/^\/api\/tenant\/menu-items\/([^/]+)$/);
  if (menuItemMatch && method === 'PATCH') {
    const id = decodeURIComponent(menuItemMatch[1]);
    const target = db.menuItems.find((m) => m.id === id);
    if (!target) throw new ApiError('Menu item not found', 404);
    const updated: MenuItem = { ...target, ...(body as Partial<MenuItem>) };
    db.menuItems = db.menuItems.map((m) => (m.id === id ? updated : m));
    notifyStateChange();
    emitSandboxWsEvent({ type: 'menu:updated', payload: { restaurantId: REST_ID } });
    return { item: updated, menuItem: updated };
  }

  // 15. Restaurant Settings Update (Admin)
  if (pathOnly === '/api/tenant/settings' && (method === 'PATCH' || method === 'PUT')) {
    db.restaurant = { ...db.restaurant, ...(body as Partial<Restaurant>) };
    notifyStateChange();
    emitSandboxWsEvent({ type: 'restaurant:updated', payload: { restaurant: db.restaurant } });
    return { restaurant: db.restaurant };
  }

  // 16. Cash Shifts & Z-Reports
  if (pathOnly === '/api/tenant/cash-shifts' && method === 'GET') {
    return { shifts: db.cashShifts };
  }
  if (pathOnly === '/api/tenant/z-report' && method === 'GET') {
    return { report: buildZReport() };
  }
  if (pathOnly === '/api/tenant/z-reports' && method === 'GET') {
    return { snapshots: db.zReportSnapshots };
  }
  if (pathOnly === '/api/tenant/z-reports/snapshot' && method === 'POST') {
    const snap: ZReportSnapshot = {
      id: `z-${Date.now()}`,
      restaurantId: REST_ID,
      date: new Date().toISOString().slice(0, 10),
      savedAt: new Date().toISOString(),
      trigger: 'manual',
      report: buildZReport(),
    };
    db.zReportSnapshots = [snap, ...db.zReportSnapshots];
    return { snapshot: snap };
  }

  // 17. Feedback / Inventory / Reservations / Games safe fallbacks
  if (pathOnly === '/api/public/feedback' && method === 'POST') {
    const fb: GuestFeedback = {
      id: `fb-${Date.now()}`,
      restaurantId: REST_ID,
      tableNumber: String(body.tableNumber ?? 'T04'),
      message: String(body.message ?? body.comment ?? ''),
      rating: Number(body.rating ?? 5),
      kind: 'review',
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    db.feedbacks = [fb, ...db.feedbacks];
    emitSandboxWsEvent({ type: 'feedback:created', payload: { feedback: fb } });
    return { feedback: fb };
  }
  if (pathOnly.startsWith('/api/public/games/leaderboard/')) {
    return { entries: [] };
  }
  if (pathOnly === '/api/tenant/inventory') {
    return { ingredients: [], items: db.menuItems };
  }
  if (pathOnly === '/api/tenant/reservations') {
    return { reservations: [] };
  }
  if (pathOnly === '/api/auth/passkey/list') {
    return { passkeys: [] };
  }
  if (pathOnly === '/api/tenant/staff') {
    return { staff: db.staff };
  }

  // Generic safe no-op for any other tenant/public call in sandbox (NEVER hits network!)
  return { ok: true, sandbox: true };
};

export function activatePublicSandboxInterceptor(): () => void {
  setSandboxSocketMode(true);
  setSandboxApiInterceptor(sandboxInterceptor);
  return () => {
    setSandboxApiInterceptor(null);
    setSandboxSocketMode(false);
  };
}
