import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_ADDRESSES,
  INITIAL_COMPANIES,
  INITIAL_CONSENTS,
  INITIAL_EQUIPMENT,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PROFILE,
  INITIAL_SERVICE_REQUESTS,
} from '../data/mockAccount';
import { PRODUCTS } from '../data/products';
import type {
  AccountProfile,
  AccountTab,
  CartItem,
  CompanyProfile,
  ConsentState,
  DeliveryAddress,
  EquipmentUnit,
  LegalDocId,
  Order,
  RouteView,
  ServiceRequest,
  UserNotification,
} from '../types';

export interface CatalogFilters {
  categoryId: string;
  subcategory: string;
  brands: string[];
  voltages: string[];
  onlyInStock: boolean;
  onlyPromo: boolean;
  onlyHeated: boolean;
  priceMin: string;
  priceMax: string;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'discount';
  viewMode: 'grid' | 'list';
}

export const DEFAULT_FILTERS: CatalogFilters = {
  categoryId: 'all',
  subcategory: 'all',
  brands: [],
  voltages: [],
  onlyInStock: false,
  onlyPromo: false,
  onlyHeated: false,
  priceMin: '',
  priceMax: '',
  sortBy: 'popular',
  viewMode: 'grid',
};

interface PersistedState {
  cart: CartItem[];
  compareIds: number[];
  favoriteIds: number[];
  recentIds: number[];
  city: string;
  profile: AccountProfile;
  companies: CompanyProfile[];
  addresses: DeliveryAddress[];
  orders: Order[];
  equipment: EquipmentUnit[];
  serviceRequests: ServiceRequest[];
  notifications: UserNotification[];
  consents: ConsentState;
}

const STORAGE_KEY = 'portotecnica_redesign_state_v1';

function loadInitial(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        cart: Array.isArray(parsed.cart) ? parsed.cart : [{ productId: 1314, quantity: 1 }],
        compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds : [1314, 1302],
        favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [1083, 3754, 3869],
        recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [1314, 1419, 3768],
        city: parsed.city ?? 'Москва и МО',
        profile: parsed.profile ?? INITIAL_PROFILE,
        companies: parsed.companies ?? INITIAL_COMPANIES,
        addresses: parsed.addresses ?? INITIAL_ADDRESSES,
        orders: parsed.orders ?? INITIAL_ORDERS,
        equipment: parsed.equipment ?? INITIAL_EQUIPMENT,
        serviceRequests: parsed.serviceRequests ?? INITIAL_SERVICE_REQUESTS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        consents: parsed.consents ?? INITIAL_CONSENTS,
      };
    }
  } catch {
    // ignore storage read errors
  }
  return {
    cart: [{ productId: 1314, quantity: 1 }],
    compareIds: [1314, 1302],
    favoriteIds: [1083, 3754, 3869],
    recentIds: [1314, 1419, 3768],
    city: 'Москва и МО',
    profile: INITIAL_PROFILE,
    companies: INITIAL_COMPANIES,
    addresses: INITIAL_ADDRESSES,
    orders: INITIAL_ORDERS,
    equipment: INITIAL_EQUIPMENT,
    serviceRequests: INITIAL_SERVICE_REQUESTS,
    notifications: INITIAL_NOTIFICATIONS,
    consents: INITIAL_CONSENTS,
  };
}

interface StoreContextValue {
  view: RouteView;
  navTick: number;
  quickViewProductId: number | null;
  setQuickViewProductId: (id: number | null) => void;
  activeProductId: number | null;
  accountTab: AccountTab;
  activeLegalDoc: LegalDocId;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filters: CatalogFilters;
  setFilters: (patch: Partial<CatalogFilters>) => void;
  resetFilters: () => void;
  navigate: (
    view: RouteView,
    opts?: {
      productId?: number;
      categoryId?: string;
      subcategory?: string;
      promoOnly?: boolean;
      accountTab?: AccountTab;
      legalDoc?: LegalDocId;
      search?: string;
    },
  ) => void;

  city: string;
  setCity: (city: string) => void;
  isCookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (productId: number, qty?: number) => void;
  updateCartQty: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;

  compareIds: number[];
  toggleCompare: (productId: number) => void;
  clearCompare: () => void;

  favoriteIds: number[];
  toggleFavorite: (productId: number) => void;

  recentIds: number[];

  profile: AccountProfile;
  updateProfile: (patch: Partial<AccountProfile>) => void;

  companies: CompanyProfile[];
  addCompany: (company: Omit<CompanyProfile, 'id'>) => void;
  setDefaultCompany: (id: string) => void;
  deleteCompany: (id: string) => void;

  addresses: DeliveryAddress[];
  addAddress: (addr: Omit<DeliveryAddress, 'id'>) => void;
  setDefaultAddress: (id: string) => void;
  deleteAddress: (id: string) => void;

  orders: Order[];
  placeOrder: (order: Omit<Order, 'id' | 'createdAt' | 'timeline'>) => Order;

  equipment: EquipmentUnit[];
  addEquipment: (unit: Omit<EquipmentUnit, 'id'>) => void;

  serviceRequests: ServiceRequest[];
  createServiceRequest: (req: Omit<ServiceRequest, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;

  notifications: UserNotification[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  consents: ConsentState;
  updateConsents: (patch: Partial<ConsentState>) => void;

  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitial());
  const [view, setView] = useState<RouteView>(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get('devices') === '1' ? 'prototypes' : 'home';
    } catch {
      return 'home';
    }
  });
  const [navTick, setNavTick] = useState(0);
  const [quickViewProductId, setQuickViewProductId] = useState<number | null>(null);
  const [activeProductId, setActiveProductId] = useState<number | null>(1314);
  const [accountTab, setAccountTab] = useState<AccountTab>('overview');
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId>('offer');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFiltersState] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [isCookieModalOpen, setCookieModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate: StoreContextValue['navigate'] = (nextView, opts) => {
    if (opts?.productId !== undefined) {
      setActiveProductId(opts.productId);
      setState((prev) => ({
        ...prev,
        recentIds: [opts.productId!, ...prev.recentIds.filter((id) => id !== opts.productId)].slice(0, 8),
      }));
    }
    if (opts?.categoryId !== undefined) {
      setFiltersState((prev) => ({
        ...DEFAULT_FILTERS,
        viewMode: prev.viewMode,
        categoryId: opts.categoryId!,
        subcategory: opts.subcategory ?? 'all',
        onlyPromo: Boolean(opts.promoOnly),
      }));
    } else if (opts?.subcategory !== undefined) {
      setFiltersState((prev) => ({ ...prev, subcategory: opts.subcategory! }));
    } else if (opts?.promoOnly) {
      setFiltersState({ ...DEFAULT_FILTERS, onlyPromo: true });
    }
    if (opts?.search !== undefined) {
      setSearchQuery(opts.search);
    }
    if (opts?.accountTab) {
      setAccountTab(opts.accountTab);
    }
    if (opts?.legalDoc) {
      setActiveLegalDoc(opts.legalDoc);
    }
    setView(nextView);
    setNavTick((n) => n + 1);
    setQuickViewProductId(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const setFilters = (patch: Partial<CatalogFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFiltersState(DEFAULT_FILTERS);
    setSearchQuery('');
  };

  const addToCart = (productId: number, qty = 1) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setState((prev) => {
      const existing = prev.cart.find((item) => item.productId === productId);
      const cart = existing
        ? prev.cart.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + qty } : item,
          )
        : [...prev.cart, { productId, quantity: qty }];
      return { ...prev, cart };
    });
    if (product) {
      showToast(`Добавлено в корзину: ${product.shortName}`);
    }
  };

  const updateCartQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item)),
    }));
  };

  const removeFromCart = (productId: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.productId !== productId),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const toggleCompare = (productId: number) => {
    setState((prev) => {
      if (prev.compareIds.includes(productId)) {
        showToast('Удалено из сравнения');
        return { ...prev, compareIds: prev.compareIds.filter((id) => id !== productId) };
      }
      if (prev.compareIds.length >= 4) {
        showToast('Можно сравнивать не более 4 моделей одновременно');
        return prev;
      }
      showToast('Добавлено к сравнению');
      return { ...prev, compareIds: [...prev.compareIds, productId] };
    });
  };

  const clearCompare = () => setState((prev) => ({ ...prev, compareIds: [] }));

  const toggleFavorite = (productId: number) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(productId);
      showToast(exists ? 'Убрано из избранного' : 'Сохранено в избранное');
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((id) => id !== productId)
          : [productId, ...prev.favoriteIds],
      };
    });
  };

  const setCity = (city: string) => {
    setState((prev) => ({ ...prev, city }));
    showToast(`Выбран регион: ${city}`);
  };

  const updateProfile = (patch: Partial<AccountProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    showToast('Данные профиля обновлены');
  };

  const addCompany = (company: Omit<CompanyProfile, 'id'>) => {
    const id = `comp-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      companies: [
        ...prev.companies.map((c) => (company.isDefault ? { ...c, isDefault: false } : c)),
        { ...company, id },
      ],
    }));
    showToast('Организация добавлена');
  };

  const setDefaultCompany = (id: string) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => ({ ...c, isDefault: c.id === id })),
    }));
  };

  const deleteCompany = (id: string) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.filter((c) => c.id !== id),
    }));
    showToast('Карточка организации удалена');
  };

  const addAddress = (addr: Omit<DeliveryAddress, 'id'>) => {
    const id = `addr-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses.map((a) => (addr.isDefault ? { ...a, isDefault: false } : a)),
        { ...addr, id },
      ],
    }));
    showToast('Адрес доставки сохранён');
  };

  const setDefaultAddress = (id: string) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  };

  const deleteAddress = (id: string) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== id),
    }));
    showToast('Адрес удалён');
  };

  const placeOrder: StoreContextValue['placeOrder'] = (orderData) => {
    const num = 1049 + state.orders.length;
    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU');
    const order: Order = {
      ...orderData,
      id: `PT-2026-${num}`,
      createdAt: dateStr,
      receiptNumber: orderData.paymentMethod === 'invoice' ? undefined : `ФД 00049${num}`,
      fiscalSign: orderData.paymentMethod === 'invoice' ? undefined : `ФПД 40291${num}7`,
      timeline: [
        {
          date: dateStr,
          title: 'Заказ оформлен',
          detail:
            orderData.paymentMethod === 'invoice'
              ? 'Сформирован счёт с НДС 22% на оплату по безналу'
              : 'Заказ зарегистрирован, чек 54-ФЗ будет отправлен на email после расчёта',
          done: true,
        },
        {
          date: 'Ожидается',
          title: orderData.paymentMethod === 'invoice' ? 'Подтверждение оплаты' : 'Комплектация на складе Реутов',
          detail: 'Резерв товара сохраняется 3 рабочих дня',
          done: false,
        },
      ],
    };
    const notif: UserNotification = {
      id: `n-${Date.now()}`,
      date: dateStr,
      title: `Оформлен заказ ${order.id}`,
      body: `Сумма ${new Intl.NumberFormat('ru-RU').format(order.total)} ₽, включая НДС 22%. Документы доступны в кабинете.`,
      category: 'order',
      read: false,
    };
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(`Заказ ${order.id} успешно оформлен`);
    return order;
  };

  const addEquipment = (unit: Omit<EquipmentUnit, 'id'>) => {
    setState((prev) => ({
      ...prev,
      equipment: [{ ...unit, id: `eq-${Date.now()}` }, ...prev.equipment],
    }));
    showToast('Оборудование добавлено в парк');
  };

  const createServiceRequest: StoreContextValue['createServiceRequest'] = (req) => {
    const now = new Date().toLocaleDateString('ru-RU');
    const created: ServiceRequest = {
      ...req,
      id: `SR-2026-0${200 + state.serviceRequests.length}`,
      createdAt: now,
      updatedAt: now,
      status: 'accepted',
    };
    const notif: UserNotification = {
      id: `n-${Date.now()}`,
      date: now,
      title: `Создана сервисная заявка ${created.id}`,
      body: `${created.equipmentName} (с/н ${created.serialNumber}). Дефектовка до 2 рабочих дней.`,
      category: 'service',
      read: false,
    };
    setState((prev) => ({
      ...prev,
      serviceRequests: [created, ...prev.serviceRequests],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(`Заявка ${created.id} зарегистрирована`);
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const updateConsents = (patch: Partial<ConsentState>) => {
    const stamp = new Date().toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
    setState((prev) => ({
      ...prev,
      consents: {
        ...prev.consents,
        ...patch,
        ...(patch.pdnProcessing !== undefined ? { pdnTimestamp: stamp } : {}),
        ...(patch.marketingEmail !== undefined || patch.marketingSms !== undefined
          ? { marketingTimestamp: stamp }
          : {}),
      },
    }));
  };

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart],
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((sum, item) => {
        const p = PRODUCTS.find((prod) => prod.id === item.productId);
        return sum + (p ? p.price * item.quantity : 0);
      }, 0),
    [state.cart],
  );

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const value: StoreContextValue = {
    view,
    navTick,
    quickViewProductId,
    setQuickViewProductId,
    activeProductId,
    accountTab,
    activeLegalDoc,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    resetFilters,
    navigate,
    city: state.city,
    setCity,
    isCookieModalOpen,
    setCookieModalOpen,
    cart: state.cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    compareIds: state.compareIds,
    toggleCompare,
    clearCompare,
    favoriteIds: state.favoriteIds,
    toggleFavorite,
    recentIds: state.recentIds,
    profile: state.profile,
    updateProfile,
    companies: state.companies,
    addCompany,
    setDefaultCompany,
    deleteCompany,
    addresses: state.addresses,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    orders: state.orders,
    placeOrder,
    equipment: state.equipment,
    addEquipment,
    serviceRequests: state.serviceRequests,
    createServiceRequest,
    notifications: state.notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    consents: state.consents,
    updateConsents,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
