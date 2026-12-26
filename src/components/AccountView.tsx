import { useState } from 'react';
import {
  Bell,
  Building2,
  Download,
  FileText,
  Heart,
  LayoutDashboard,
  Layers,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  Wrench,
} from 'lucide-react';
import { COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { AccountTab, OrderStatus, ServiceRequest } from '../types';
import { downloadOrderDocument, formatRub } from '../utils/format';
import { ProductCard } from './ProductCard';
import { SelectMenu } from './SelectMenu';

const STATUS_LABELS: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: 'Новый', cls: 'bg-[var(--surface-raised)] text-[var(--ink)]' },
  awaiting_payment: { label: 'Ожидает оплаты', cls: 'bg-[var(--warning-soft)] text-[var(--warning)]' },
  paid: { label: 'Оплачен', cls: 'bg-[var(--brand-soft)] text-[var(--brand-deep)]' },
  in_transit: { label: 'В пути (ТК)', cls: 'bg-[var(--info-soft)] text-[var(--info)]' },
  ready_pickup: { label: 'Готов к выдаче', cls: 'bg-[var(--brand-soft)] text-[var(--brand-deep)]' },
  delivered: { label: 'Доставлен', cls: 'bg-[var(--surface-raised)] text-[var(--ink-secondary)]' },
  cancelled: { label: 'Отменён', cls: 'bg-[var(--danger-soft)] text-[var(--danger)]' },
};

const SERVICE_STATUS_LABELS: Record<ServiceRequest['status'], string> = {
  accepted: 'Принята',
  diagnostics: 'Диагностика',
  waiting_parts: 'Ожидает запчасть',
  completed: 'Выполнена',
};

const ACCOUNT_NAV: { id: AccountTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Обзор', icon: <LayoutDashboard className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'orders', label: 'Заказы и трекинг', icon: <Package className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'equipment', label: 'Парк оборудования', icon: <Layers className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'service', label: 'Сервис и ремонт', icon: <Wrench className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'companies', label: 'Компании и реквизиты', icon: <Building2 className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'addresses', label: 'Адреса доставки', icon: <MapPin className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'documents', label: 'Документы и чеки', icon: <FileText className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'favorites', label: 'Избранное', icon: <Heart className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'consents', label: 'Согласия и данные', icon: <Shield className="h-4 w-4" strokeWidth={1.6} /> },
  { id: 'notifications', label: 'Уведомления', icon: <Bell className="h-4 w-4" strokeWidth={1.6} /> },
];

export function AccountView() {
  const {
    accountTab,
    navigate,
    profile,
    updateProfile,
    orders,
    equipment,
    addEquipment,
    serviceRequests,
    createServiceRequest,
    companies,
    addCompany,
    setDefaultCompany,
    deleteCompany,
    addresses,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    favoriteIds,
    consents,
    updateConsents,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    addToCart,
    showToast,
  } = useStore();

  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'done'>('all');

  // Add company form
  const [showCompForm, setShowCompForm] = useState(false);
  const [compName, setCompName] = useState('');
  const [compInn, setCompInn] = useState('');
  const [compKpp, setCompKpp] = useState('');
  const [compOgrn, setCompOgrn] = useState('');
  const [compBank, setCompBank] = useState('');
  const [compRs, setCompRs] = useState('');

  // Add address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrCity, setAddrCity] = useState('Москва');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrContact, setAddrContact] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  // Add equipment form
  const [showEqForm, setShowEqForm] = useState(false);
  const [eqName, setEqName] = useState('Portotecnica Royal-C 2217 P');
  const [eqSerial, setEqSerial] = useState('');
  const [eqLocation, setEqLocation] = useState('');

  // Service request form
  const [srEquip, setSrEquip] = useState(equipment[0]?.name ?? '');
  const [srSerial, setSrSerial] = useState(equipment[0]?.serialNumber ?? '');
  const [srType, setSrType] = useState<ServiceRequest['issueType']>('Плановое ТО');
  const [srDesc, setSrDesc] = useState('');
  const [srConsent, setSrConsent] = useState(false);

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'active') return !['delivered', 'cancelled'].includes(o.status);
    if (orderFilter === 'done') return ['delivered', 'cancelled'].includes(o.status);
    return true;
  });

  const handleRepeatOrder = (items: (typeof orders)[number]['items']) => {
    items.forEach((it) => addToCart(it.productId, it.quantity));
    showToast(`Добавлено позиций в корзину: ${items.length}`);
    navigate('cart');
  };

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim() || !compInn.trim()) return;
    addCompany({
      name: compName.trim(),
      inn: compInn.trim(),
      kpp: compKpp.trim(),
      ogrn: compOgrn.trim() || 'не указан',
      legalAddress: 'Уточняется при первом счёте',
      bankName: compBank.trim() || 'Не указан',
      bik: '',
      checkingAccount: compRs.trim(),
      correspondentAccount: '',
      isDefault: companies.length === 0,
    });
    setCompName('');
    setCompInn('');
    setCompKpp('');
    setCompOgrn('');
    setCompBank('');
    setCompRs('');
    setShowCompForm(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrStreet.trim()) return;
    addAddress({
      label: addrLabel.trim(),
      city: addrCity.trim(),
      street: addrStreet.trim(),
      contactName: addrContact.trim() || profile.fullName,
      phone: addrPhone.trim() || profile.phone,
      note: '',
      isDefault: addresses.length === 0,
    });
    setAddrLabel('');
    setAddrStreet('');
    setAddrContact('');
    setAddrPhone('');
    setShowAddrForm(false);
  };

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim() || !eqSerial.trim()) return;
    const now = new Date().toLocaleDateString('ru-RU');
    addEquipment({
      productId: 1083,
      name: eqName.trim(),
      sku: 'по с/н',
      serialNumber: eqSerial.trim(),
      purchaseDate: now,
      warrantyUntil: '12 мес. с даты покупки',
      lastServiceDate: now,
      nextServiceDate: 'через 6 мес.',
      location: eqLocation.trim() || 'Основной объект',
      hoursWorked: 0,
      status: 'ok',
    });
    setEqSerial('');
    setEqLocation('');
    setShowEqForm(false);
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srEquip.trim() || !srDesc.trim() || !srConsent) return;
    createServiceRequest({
      equipmentName: srEquip.trim(),
      serialNumber: srSerial.trim() || 'не указан',
      issueType: srType,
      description: srDesc.trim(),
      estimateNote: 'Принято. Дефектовка на складе Реутов до 2 рабочих дней.',
    });
    setSrDesc('');
    setSrConsent(false);
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      operator: COMPANY.legalFullName,
      profile,
      companies,
      addresses,
      consents,
      ordersCount: orders.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portotecnica-my-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Выгрузка данных сформирована');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1
            className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
            style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}
          >
            Личный кабинет
          </h1>
          <p className="mt-0.5 text-[14px] text-[var(--ink-secondary)]">
            {profile.fullName}, клиент с {profile.registeredAt}
          </p>
        </div>
        <span className="text-[13px] text-[var(--ink-muted)]">
          Демо-режим: данные хранятся локально в браузере
        </span>
      </div>

      {/* Mobile horizontal tab bar */}
      <div
        role="tablist"
        aria-label="Разделы личного кабинета"
        className="mt-5 flex overflow-x-auto border-b border-[var(--line-strong)] lg:hidden no-scrollbar"
      >
        {ACCOUNT_NAV.map((item) => {
          const active = accountTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => navigate('account', { accountTab: item.id })}
              className={`relative shrink-0 px-3.5 py-2.5 text-[14px] ${
                active ? 'font-semibold text-[var(--brand-deep)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {item.label}
              <span
                className={`absolute bottom-[-1px] left-0 right-0 h-[2px] ${
                  active ? 'bg-[var(--brand-deep)]' : 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
        {/* Desktop sidebar */}
        <aside className="hidden rounded-xl border border-[var(--line)] bg-white p-2.5 lg:block">
          <nav className="space-y-0.5" aria-label="Разделы личного кабинета">
            {ACCOUNT_NAV.map((item) => {
              const active = accountTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('account', { accountTab: item.id })}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[14px] ${
                    active
                      ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.id === 'notifications' && unreadNotificationsCount > 0 && (
                    <span className="rounded bg-[var(--brand-deep)] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white tabular-nums">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main tab content */}
        <div className="min-w-0 space-y-6">
          {accountTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                <div className="rounded-xl border border-[var(--line)] bg-white p-4">
                  <div className="text-[13px] text-[var(--ink-muted)]">Заказов всего</div>
                  <div className="mt-1 text-[26px] font-semibold text-[var(--ink)] tabular-nums">
                    {orders.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-white p-4">
                  <div className="text-[13px] text-[var(--ink-muted)]">Единиц в парке</div>
                  <div className="mt-1 text-[26px] font-semibold text-[var(--ink)] tabular-nums">
                    {equipment.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-white p-4">
                  <div className="text-[13px] text-[var(--ink-muted)]">Бонусные баллы</div>
                  <div className="mt-1 text-[26px] font-semibold text-[var(--brand-deep)] tabular-nums">
                    {new Intl.NumberFormat('ru-RU').format(profile.bonusPoints)}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-white p-4">
                  <div className="text-[13px] text-[var(--ink-muted)]">Активных заявок ТО</div>
                  <div className="mt-1 text-[26px] font-semibold text-[var(--ink)] tabular-nums">
                    {serviceRequests.filter((s) => s.status !== 'completed').length}
                  </div>
                </div>
              </div>

              {/* Editable quick profile */}
              <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">Контактные данные</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3 text-[14px]">
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-muted)]">ФИО</label>
                    <input
                      type="text"
                      value={profile.fullName}
                      onChange={(e) => updateProfile({ fullName: e.target.value })}
                      className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-muted)]">Электронная почта</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => updateProfile({ email: e.target.value })}
                      className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-muted)]">Телефон</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => updateProfile({ phone: e.target.value })}
                      className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 tabular-nums"
                    />
                  </div>
                </div>
              </section>

              {/* Latest order + maintenance alert */}
              <div className="grid gap-4 lg:grid-cols-2">
                {orders[0] && (
                  <section className="rounded-xl border border-[var(--line)] bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[16px] font-semibold text-[var(--ink)]">Последний заказ</h2>
                      <button
                        type="button"
                        onClick={() => navigate('account', { accountTab: 'orders' })}
                        className="text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                      >
                        Все заказы
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 text-[14px] tabular-nums">
                      <span className="font-semibold text-[var(--ink)]">{orders[0].id} от {orders[0].createdAt}</span>
                      <span className={`rounded px-2 py-0.5 text-[12px] font-medium ${STATUS_LABELS[orders[0].status].cls}`}>
                        {STATUS_LABELS[orders[0].status].label}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[var(--ink-secondary)] tabular-nums">
                      {orders[0].items.length} поз. на сумму {formatRub(orders[0].total)} (в т.ч. НДС 22%)
                    </p>
                    {orders[0].trackingCode && (
                      <p className="mt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
                        {orders[0].carrierName}: {orders[0].trackingCode}
                      </p>
                    )}
                  </section>
                )}

                <section className="rounded-xl border border-[var(--line)] bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-[var(--ink)]">Ближайшее обслуживание</h2>
                    <button
                      type="button"
                      onClick={() => navigate('account', { accountTab: 'equipment' })}
                      className="text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                    >
                      Весь парк
                    </button>
                  </div>
                  {equipment[0] && (
                    <div className="mt-3 text-[14px]">
                      <p className="font-semibold text-[var(--ink)]">{equipment[0].name}</p>
                      <p className="mt-0.5 text-[13px] text-[var(--ink-muted)] tabular-nums">
                        с/н {equipment[0].serialNumber}, наработка {equipment[0].hoursWorked} ч
                      </p>
                      <p className="mt-1 text-[13px] font-medium text-[var(--warning)]">
                        Плановое ТО до {equipment[0].nextServiceDate}
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {accountTab === 'orders' && (
            <section className="space-y-4">
              <div className="flex border-b border-[var(--line-strong)]" role="tablist">
                {(
                  [
                    ['all', `Все заказы (${orders.length})`],
                    ['active', 'В работе'],
                    ['done', 'Завершённые'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={orderFilter === id}
                    onClick={() => setOrderFilter(id)}
                    className={`relative px-4 py-2.5 text-[14px] ${
                      orderFilter === id ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {label}
                    <span
                      className={`absolute bottom-[-1px] left-0 right-0 h-[2px] ${
                        orderFilter === id ? 'bg-[var(--brand-deep)]' : 'bg-transparent'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {filteredOrders.map((order) => (
                <article key={order.id} className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
                    <div className="tabular-nums">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-[17px] font-semibold text-[var(--ink)]">Заказ {order.id}</h2>
                        <span className={`rounded px-2 py-0.5 text-[12px] font-medium ${STATUS_LABELS[order.status].cls}`}>
                          {STATUS_LABELS[order.status].label}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
                        от {order.createdAt}
                        {order.companyName ? `, ${order.companyName} (ИНН ${order.companyInn})` : ', физическое лицо'}
                      </p>
                    </div>
                    <div className="text-left sm:text-right tabular-nums">
                      <div className="text-[20px] font-bold text-[var(--ink)]">{formatRub(order.total)}</div>
                      <div className="text-[13px] text-[var(--ink-muted)]">НДС 22%: {formatRub(order.vatAmount)}</div>
                    </div>
                  </div>

                  {/* Items */}
                  <ul className="divide-y divide-[var(--line)]">
                    {order.items.map((it) => (
                      <li key={it.productId} className="flex items-center gap-3 py-3 text-[14px]">
                        <img
                          src={it.image}
                          alt={it.name}
                          className="h-12 w-12 shrink-0 rounded bg-[#fbfcfb] object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium text-[var(--ink)]">{it.name}</div>
                          <div className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                            Арт. {it.sku}, {it.quantity} шт. × {formatRub(it.price)}
                          </div>
                        </div>
                        <div className="shrink-0 font-semibold tabular-nums">
                          {formatRub(it.price * it.quantity)}
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Tracking timeline */}
                  <div className="mt-4 rounded-lg bg-[var(--bg)] p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-[var(--ink)]">История доставки</span>
                      {order.trackingCode && (
                        <span className="text-[var(--ink-secondary)] tabular-nums">
                          {order.carrierName}: {order.trackingCode}
                        </span>
                      )}
                    </div>
                    <ol className="space-y-1.5 text-[13px]">
                      {order.timeline.map((step) => (
                        <li key={step.title} className="flex flex-wrap gap-x-2">
                          <span className="w-24 shrink-0 text-[var(--ink-muted)] tabular-nums">{step.date}</span>
                          <span className={step.done ? 'font-medium text-[var(--ink)]' : 'text-[var(--ink-muted)]'}>
                            {step.title}:
                          </span>
                          <span className="text-[var(--ink-secondary)]">{step.detail}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Docs & actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {order.documents.map((doc) => (
                        <button
                          key={doc.title}
                          type="button"
                          onClick={() => downloadOrderDocument(order, doc.kind)}
                          className="ui-btn inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--line-strong)] bg-white px-3 text-[13px] text-[var(--ink)] hover:border-[var(--brand-deep)]"
                        >
                          <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {doc.kind === 'invoice'
                            ? 'Счёт'
                            : doc.kind === 'upd'
                              ? 'УПД'
                              : doc.kind === 'receipt'
                                ? 'Чек'
                                : 'Гарантия'}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRepeatOrder(order.items)}
                      className="ui-btn inline-flex h-8 items-center gap-1.5 text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Повторить заказ
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )}

          {accountTab === 'equipment' && (
            <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">Мой парк оборудования</h2>
                  <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                    Учёт серийных номеров, сроков гарантии и регламентного ТО.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEqForm((v) => !v)}
                  className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-deep)] px-3.5 text-[13px] font-medium text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.7} />
                  Добавить технику
                </button>
              </div>

              {showEqForm && (
                <form onSubmit={handleAddEquipment} className="mt-4 grid gap-3 rounded-lg bg-[var(--bg)] p-4 sm:grid-cols-3">
                  <input
                    required
                    type="text"
                    value={eqName}
                    onChange={(e) => setEqName(e.target.value)}
                    placeholder="Модель оборудования"
                    className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]"
                  />
                  <input
                    required
                    type="text"
                    value={eqSerial}
                    onChange={(e) => setEqSerial(e.target.value)}
                    placeholder="Серийный номер"
                    className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={eqLocation}
                      onChange={(e) => setEqLocation(e.target.value)}
                      placeholder="Бокс / адрес"
                      className="h-9 flex-1 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-lg bg-[var(--ink)] px-3 text-[13px] font-medium text-white"
                    >
                      Сохранить
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 overflow-x-auto thin-scroll">
                <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[var(--line-strong)] text-[var(--ink-muted)]">
                      <th className="py-2.5 pr-3 font-medium">Модель и с/н</th>
                      <th className="py-2.5 pr-3 font-medium">Объект</th>
                      <th className="py-2.5 pr-3 font-medium">Гарантия до</th>
                      <th className="py-2.5 pr-3 font-medium">Наработка</th>
                      <th className="py-2.5 pr-3 font-medium">Следующее ТО</th>
                      <th className="py-2.5 font-medium" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)] tabular-nums">
                    {equipment.map((eq) => (
                      <tr key={eq.id}>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-[var(--ink)]">{eq.name}</div>
                          <div className="text-[var(--ink-muted)]">с/н {eq.serialNumber}</div>
                        </td>
                        <td className="py-3 pr-3 text-[var(--ink-secondary)]">{eq.location}</td>
                        <td className="py-3 pr-3">{eq.warrantyUntil}</td>
                        <td className="py-3 pr-3">{eq.hoursWorked} ч</td>
                        <td className="py-3 pr-3">
                          <span
                            className={
                              eq.status === 'service_soon'
                                ? 'font-medium text-[var(--warning)]'
                                : 'text-[var(--brand-deep)]'
                            }
                          >
                            {eq.nextServiceDate}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSrEquip(eq.name);
                              setSrSerial(eq.serialNumber);
                              navigate('account', { accountTab: 'service' });
                            }}
                            className="font-medium text-[var(--brand-deep)] hover:underline"
                          >
                            Заявка в сервис
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {accountTab === 'service' && (
            <div className="space-y-6">
              <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">Новая заявка на ремонт или ТО</h2>
                <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                  Диагностика и дефектовка в сервисном центре ({COMPANY.pickupAddressShort}) до 2 рабочих дней.
                </p>
                <form onSubmit={handleCreateService} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-secondary)]">Модель оборудования</label>
                    <input
                      required
                      type="text"
                      value={srEquip}
                      onChange={(e) => setSrEquip(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-secondary)]">Серийный номер</label>
                    <input
                      type="text"
                      value={srSerial}
                      onChange={(e) => setSrSerial(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] text-[var(--ink-secondary)]">Тип обращения</label>
                    <SelectMenu
                      value={srType}
                      onChange={(v) => setSrType(v as ServiceRequest['issueType'])}
                      ariaLabel="Тип обращения"
                      fullWidth
                      heightClass="h-10"
                      options={[
                        { value: 'Плановое ТО', label: 'Плановое ТО' },
                        { value: 'Гарантийный ремонт', label: 'Гарантийный ремонт' },
                        { value: 'Постгарантийный ремонт', label: 'Постгарантийный ремонт' },
                        { value: 'Заказ запчасти', label: 'Заказ запчасти' },
                      ]}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[13px] text-[var(--ink-secondary)]">Описание неисправности или задачи</label>
                    <textarea
                      required
                      rows={3}
                      value={srDesc}
                      onChange={(e) => setSrDesc(e.target.value)}
                      placeholder="Например: падает давление на выходе, нужна замена манжет"
                      className="w-full rounded-lg border border-[var(--line-strong)] p-3 text-[14px]"
                    />
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-[var(--ink-secondary)] sm:col-span-2">
                    <input
                      type="checkbox"
                      required
                      checked={srConsent}
                      onChange={(e) => setSrConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand-deep)]"
                    />
                    <span>
                      Даю{' '}
                      <button
                        type="button"
                        onClick={() => navigate('legal', { legalDoc: 'consent-pdn' })}
                        className="text-[var(--brand-deep)] underline"
                      >
                        отдельное согласие на обработку ПДн
                      </button>{' '}
                      (152-ФЗ).
                    </span>
                  </label>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={!srConsent}
                      className="ui-btn h-10 rounded-lg bg-[var(--brand-deep)] px-5 text-[14px] font-semibold text-white disabled:opacity-50"
                    >
                      Отправить заявку
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">История заявок</h2>
                <div className="mt-4 divide-y divide-[var(--line)]">
                  {serviceRequests.map((sr) => (
                    <article key={sr.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] tabular-nums">
                        <span className="font-semibold text-[var(--ink)]">
                          {sr.id}: {sr.equipmentName}
                        </span>
                        <span className="rounded bg-[var(--surface-raised)] px-2 py-0.5 text-[12px] font-medium text-[var(--ink-secondary)]">
                          {SERVICE_STATUS_LABELS[sr.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
                        {sr.issueType}, с/н {sr.serialNumber}, обновлена {sr.updatedAt}
                      </p>
                      <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">{sr.description}</p>
                      <p className="mt-1 text-[13px] text-[var(--brand-deep)]">{sr.estimateNote}</p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {accountTab === 'companies' && (
            <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">Компании и реквизиты (ООО и ИП)</h2>
                  <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                    Подставляются автоматически при выставлении счетов с НДС 22%.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompForm((v) => !v)}
                  className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-deep)] px-3.5 text-[13px] font-medium text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.7} />
                  Добавить организацию
                </button>
              </div>

              {showCompForm && (
                <form onSubmit={handleAddCompany} className="mt-4 grid gap-3 rounded-lg bg-[var(--bg)] p-4 sm:grid-cols-2">
                  <input required placeholder="Наименование (ООО / ИП)" value={compName} onChange={(e) => setCompName(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]" />
                  <input required placeholder="ИНН" value={compInn} onChange={(e) => setCompInn(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] tabular-nums" />
                  <input placeholder="КПП (для ООО)" value={compKpp} onChange={(e) => setCompKpp(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] tabular-nums" />
                  <input placeholder="ОГРН / ОГРНИП" value={compOgrn} onChange={(e) => setCompOgrn(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] tabular-nums" />
                  <input placeholder="Банк" value={compBank} onChange={(e) => setCompBank(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]" />
                  <input placeholder="Расчётный счёт" value={compRs} onChange={(e) => setCompRs(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] tabular-nums" />
                  <div className="sm:col-span-2">
                    <button type="submit" className="h-9 rounded-lg bg-[var(--ink)] px-4 text-[13px] font-medium text-white">
                      Сохранить карточку
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {companies.map((c) => (
                  <article key={c.id} className="rounded-lg border border-[var(--line)] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[15px] font-semibold text-[var(--ink)]">{c.name}</h3>
                        {c.isDefault && (
                          <span className="text-[13px] font-medium text-[var(--brand-deep)]">Основная</span>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Удалить ${c.name}`}
                        onClick={() => deleteCompany(c.id)}
                        className="text-[var(--ink-muted)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                    <dl className="mt-3 space-y-1 text-[13px] text-[var(--ink-secondary)] tabular-nums">
                      <div>ИНН {c.inn}{c.kpp ? `, КПП ${c.kpp}` : ''}</div>
                      <div>ОГРН {c.ogrn}</div>
                      <div>{c.bankName}</div>
                      {c.checkingAccount && <div>р/с {c.checkingAccount}</div>}
                    </dl>
                    {!c.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultCompany(c.id)}
                        className="mt-3 text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                      >
                        Сделать основной
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {accountTab === 'addresses' && (
            <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">Адреса доставки и объекты</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-deep)] px-3.5 text-[13px] font-medium text-white"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.7} />
                  Добавить адрес
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="mt-4 grid gap-3 rounded-lg bg-[var(--bg)] p-4 sm:grid-cols-2">
                  <input required placeholder="Название объекта (например, Бокс 3)" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]" />
                  <input required placeholder="Город" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]" />
                  <input required placeholder="Улица, дом, въезд" value={addrStreet} onChange={(e) => setAddrStreet(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] sm:col-span-2" />
                  <input placeholder="Контактное лицо" value={addrContact} onChange={(e) => setAddrContact(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px]" />
                  <input placeholder="Телефон" value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} className="h-9 rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[13px] tabular-nums" />
                  <div className="sm:col-span-2">
                    <button type="submit" className="h-9 rounded-lg bg-[var(--ink)] px-4 text-[13px] font-medium text-white">
                      Сохранить адрес
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {addresses.map((a) => (
                  <article key={a.id} className="rounded-lg border border-[var(--line)] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[15px] font-semibold text-[var(--ink)]">{a.label}</h3>
                        {a.isDefault && <span className="text-[13px] font-medium text-[var(--brand-deep)]">Основной</span>}
                      </div>
                      <button type="button" aria-label={`Удалить ${a.label}`} onClick={() => deleteAddress(a.id)} className="text-[var(--ink-muted)] hover:text-[var(--danger)]">
                        <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                    <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
                      {a.city}, {a.street}
                    </p>
                    <p className="mt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
                      {a.contactName}, {a.phone}
                    </p>
                    {!a.isDefault && (
                      <button type="button" onClick={() => setDefaultAddress(a.id)} className="mt-3 text-[13px] font-medium text-[var(--brand-deep)] hover:underline">
                        Выбрать по умолчанию
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {accountTab === 'documents' && (
            <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <h2 className="text-[18px] font-semibold text-[var(--ink)]">Закрывающие документы и чеки</h2>
              <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                Все счета с НДС 22%, УПД, кассовые чеки и гарантийные талоны по вашим заказам.
              </p>
              <div className="mt-4 divide-y divide-[var(--line)]">
                {orders.flatMap((order) =>
                  order.documents.map((doc) => (
                    <div
                      key={`${order.id}-${doc.title}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-[14px]"
                    >
                      <div>
                        <p className="font-medium text-[var(--ink)]">{doc.title}</p>
                        <p className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                          Заказ {order.id} от {order.createdAt}, сумма {formatRub(order.total)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadOrderDocument(order, doc.kind)}
                        className="ui-btn inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--line-strong)] px-3 text-[13px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)]"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Скачать
                      </button>
                    </div>
                  )),
                )}
              </div>
            </section>
          )}

          {accountTab === 'favorites' && (
            <section>
              <h2 className="text-[18px] font-semibold text-[var(--ink)]">Избранное</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {PRODUCTS.filter((p) => favoriteIds.includes(p.id)).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {accountTab === 'consents' && (
            <section className="space-y-5 rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">Управление согласиями и данными</h2>
                <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                  Вы можете независимо управлять каждым согласием, отозвать его или выгрузить копию своих данных.
                </p>
              </div>

              <div className="divide-y divide-[var(--line)] border-t border-[var(--line)] text-[14px]">
                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="max-w-xl">
                    <p className="font-semibold text-[var(--ink)]">Согласие на обработку персональных данных</p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)] tabular-nums">
                      Оформлено отдельным документом. Последнее обновление: {consents.pdnTimestamp}.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('legal', { legalDoc: 'consent-pdn' })}
                      className="mt-1 text-[13px] text-[var(--brand-deep)] underline"
                    >
                      Текст документа
                    </button>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium">
                    <input
                      type="checkbox"
                      checked={consents.pdnProcessing}
                      onChange={(e) => {
                        updateConsents({ pdnProcessing: e.target.checked });
                        showToast(e.target.checked ? 'Согласие на ПДн активно' : 'Зафиксирован отзыв согласия');
                      }}
                      className="h-4 w-4 accent-[var(--brand-deep)]"
                    />
                    {consents.pdnProcessing ? 'Активно' : 'Отозвано'}
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="max-w-xl">
                    <p className="font-semibold text-[var(--ink)]">Рекламная рассылка по email</p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                      Отдельное добровольное согласие на акции и поступления.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium">
                    <input
                      type="checkbox"
                      checked={consents.marketingEmail}
                      onChange={(e) => {
                        updateConsents({ marketingEmail: e.target.checked });
                        showToast(e.target.checked ? 'Подписка на email включена' : 'Отписка от email сохранена');
                      }}
                      className="h-4 w-4 accent-[var(--brand-deep)]"
                    />
                    {consents.marketingEmail ? 'Включено' : 'Отключено'}
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="max-w-xl">
                    <p className="font-semibold text-[var(--ink)]">Рекомендательные алгоритмы</p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                      Персонализированный подбор совместимых шлангов, помп и химии.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium">
                    <input
                      type="checkbox"
                      checked={consents.recommendationPersonalization}
                      onChange={(e) => {
                        updateConsents({ recommendationPersonalization: e.target.checked });
                        showToast('Настройка рекомендаций сохранена');
                      }}
                      className="h-4 w-4 accent-[var(--brand-deep)]"
                    />
                    {consents.recommendationPersonalization ? 'Включено' : 'Отключено'}
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div className="max-w-xl">
                    <p className="font-semibold text-[var(--ink)]">Аналитические cookie (без передачи за рубеж)</p>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                      Необязательные локальные метрики удобства каталога.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium">
                    <input
                      type="checkbox"
                      checked={consents.analyticsCookies}
                      onChange={(e) => {
                        updateConsents({ analyticsCookies: e.target.checked });
                        showToast('Настройка cookie сохранена');
                      }}
                      className="h-4 w-4 accent-[var(--brand-deep)]"
                    />
                    {consents.analyticsCookies ? 'Включено' : 'Отключено'}
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="ui-btn inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--line-strong)] px-4 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <Download className="h-4 w-4" strokeWidth={1.6} />
                  Скачать мои данные (JSON)
                </button>
                <a
                  href={`mailto:${COMPANY.emailLegal}?subject=Запрос на удаление персональных данных`}
                  className="ui-btn inline-flex h-10 items-center rounded-lg border border-[var(--danger)]/40 px-4 text-[14px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                >
                  Запросить удаление аккаунта
                </a>
              </div>
            </section>
          )}

          {accountTab === 'notifications' && (
            <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">Уведомления</h2>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                  >
                    Прочитать все
                  </button>
                )}
              </div>
              <div className="mt-4 divide-y divide-[var(--line)]">
                {notifications.map((n) => (
                  <article
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={`cursor-pointer py-4 first:pt-2 last:pb-0 ${n.read ? 'opacity-75' : ''}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className={`text-[14px] ${n.read ? 'font-medium text-[var(--ink)]' : 'font-semibold text-[var(--ink)]'}`}>
                        {n.title}
                      </h3>
                      <span className="text-[13px] text-[var(--ink-muted)] tabular-nums">{n.date}</span>
                    </div>
                    <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">{n.body}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
