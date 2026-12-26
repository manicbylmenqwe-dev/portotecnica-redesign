import { useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import type { CustomerType, DeliveryMethod, Order, PaymentMethod } from '../types';
import { calcVat22, downloadOrderDocument, formatRub } from '../utils/format';
import { SelectMenu } from './SelectMenu';

export function CheckoutView() {
  const {
    cart,
    cartSubtotal,
    profile,
    companies,
    addresses,
    placeOrder,
    updateConsents,
    navigate,
  } = useStore();

  const [customerType, setCustomerType] = useState<CustomerType>(profile.customerType);
  const defaultCompany = companies.find((c) => c.isDefault) ?? companies[0];
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [companyId, setCompanyId] = useState<string>(defaultCompany?.id ?? 'custom');
  const [customCompanyName, setCustomCompanyName] = useState('');
  const [customInn, setCustomInn] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('courier_msk');
  const [selectedAddress, setSelectedAddress] = useState(
    defaultAddress ? `${defaultAddress.city}, ${defaultAddress.street}` : 'г. Москва',
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    profile.customerType === 'b2b' ? 'invoice' : 'sbp',
  );

  // Separate explicit RF legal checkboxes (NEVER pre-checked!)
  const [consentPdn, setConsentPdn] = useState(false);
  const [consentOffer, setConsentOffer] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const items = cart
    .map((ci) => {
      const p = PRODUCTS.find((prod) => prod.id === ci.productId);
      return p ? { product: p, quantity: ci.quantity } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const deliveryCost =
    deliveryMethod === 'pickup' || cartSubtotal >= COMPANY.freeDeliveryThresholdMsk
      ? 0
      : COMPANY.deliveryMskBasePrice;
  const total = cartSubtotal + deliveryCost;
  const vatAmount = calcVat22(total);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Заполните ФИО, телефон и адрес электронной почты для чека 54-ФЗ.');
      return;
    }
    if (!consentPdn) {
      setErrorMsg('Необходимо отдельное согласие на обработку персональных данных (152-ФЗ).');
      return;
    }
    if (!consentOffer) {
      setErrorMsg('Подтвердите ознакомление с публичной офертой и правилами возврата (ЗоЗПП).');
      return;
    }
    setErrorMsg('');

    const selectedComp = companies.find((c) => c.id === companyId);
    const compName =
      customerType === 'b2b'
        ? selectedComp?.name ?? customCompanyName.trim()
        : undefined;
    const compInn =
      customerType === 'b2b'
        ? selectedComp?.inn ?? customInn.trim()
        : undefined;

    if (consentMarketing) {
      updateConsents({ marketingEmail: true });
    }

    const addressFinal =
      deliveryMethod === 'pickup'
        ? `Самовывоз: ${COMPANY.actualAddress}`
        : selectedAddress.trim() || 'г. Москва';

    const order = placeOrder({
      status: paymentMethod === 'invoice' ? 'awaiting_payment' : 'paid',
      customerType,
      companyName: compName || undefined,
      companyInn: compInn || undefined,
      paymentMethod,
      deliveryMethod,
      deliveryAddress: addressFinal,
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        quantity,
        image: product.image,
      })),
      subtotal: cartSubtotal,
      discount: 0,
      deliveryCost,
      total,
      vatAmount,
      documents:
        paymentMethod === 'invoice'
          ? [
              { title: 'Счёт на оплату (с НДС 22%)', kind: 'invoice' },
              { title: 'Проект УПД', kind: 'upd' },
            ]
          : [
              { title: 'Электронный чек 54-ФЗ', kind: 'receipt' },
              { title: 'Гарантийный талон', kind: 'warranty' },
            ],
    });
    setPlacedOrder(order);
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-[var(--line)] bg-white p-6 sm:p-8">
          <CheckCircle2 className="h-10 w-10 text-[var(--brand-deep)]" strokeWidth={1.6} />
          <h1 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Заказ {placedOrder.id} оформлен
          </h1>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
            Демонстрационное оформление заказа завершено. Документы доступны в разделе «Заказы» личного кабинета и по кнопке ниже.
          </p>

          <dl className="mt-6 space-y-2 border-y border-[var(--line)] py-4 text-[14px] tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Сумма к оплате</dt>
              <dd className="font-semibold text-[var(--ink)]">{formatRub(placedOrder.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">В т.ч. НДС 22% (22/122)</dt>
              <dd>{formatRub(placedOrder.vatAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Получение</dt>
              <dd className="max-w-[60%] text-right">{placedOrder.deliveryAddress}</dd>
            </div>
            {placedOrder.receiptNumber && (
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Фискальный чек (54-ФЗ)</dt>
                <dd>{placedOrder.receiptNumber}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                downloadOrderDocument(
                  placedOrder,
                  placedOrder.paymentMethod === 'invoice' ? 'invoice' : 'receipt',
                )
              }
              className="ui-btn inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--brand-deep)] px-5 text-[14px] font-semibold text-white"
            >
              <Download className="h-4 w-4" strokeWidth={1.6} />
              {placedOrder.paymentMethod === 'invoice' ? 'Скачать счёт' : 'Скачать чек 54-ФЗ'}
            </button>
            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'orders' })}
              className="ui-btn inline-flex h-11 items-center rounded-lg border border-[var(--line-strong)] px-5 text-[14px] font-medium text-[var(--ink)]"
            >
              Перейти в мои заказы
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <h1 className="text-[22px] font-semibold text-[var(--ink)]">Нет товаров для оформления</h1>
        <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
          Добавьте оборудование из каталога в корзину.
        </p>
        <button
          type="button"
          onClick={() => navigate('catalog', { categoryId: 'all' })}
          className="ui-btn mt-5 h-10 rounded-lg bg-[var(--brand-deep)] px-5 text-[14px] font-medium text-white"
        >
          Открыть каталог
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <h1
        className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}
      >
        Оформление заказа
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-6">
          {/* Buyer type */}
          <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">Покупатель</h2>
            <div className="mt-4 flex border-b border-[var(--line-strong)]" role="tablist">
              {(
                [
                  ['b2c', 'Физическое лицо'],
                  ['b2b', 'Организация или ИП (с НДС 22%)'],
                ] as [CustomerType, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={customerType === t}
                  onClick={() => setCustomerType(t)}
                  className={`relative px-4 py-2.5 text-[14px] ${
                    customerType === t
                      ? 'font-semibold text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                  <span
                    className={`absolute bottom-[-1px] left-0 right-0 h-[2px] ${
                      customerType === t ? 'bg-[var(--brand-deep)]' : 'bg-transparent'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  ФИО получателя
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px] focus:border-[var(--brand-deep)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Телефон
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px] tabular-nums focus:border-[var(--brand-deep)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Электронная почта (для чека 54-ФЗ и УПД)
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px] focus:border-[var(--brand-deep)] focus:outline-none"
                />
              </div>
            </div>

            {customerType === 'b2b' && (
              <div className="mt-5 border-t border-[var(--line)] pt-5">
                <label className="mb-2 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Реквизиты организации для счёта и УПД
                </label>
                <SelectMenu
                  value={companyId}
                  onChange={setCompanyId}
                  ariaLabel="Реквизиты организации для счёта и УПД"
                  fullWidth
                  heightClass="h-10"
                  options={[
                    ...companies.map((c) => ({
                      value: c.id,
                      label: c.name,
                      sublabel: `ИНН ${c.inn}${c.kpp ? `, КПП ${c.kpp}` : ''}`,
                    })),
                    { value: 'custom', label: 'Указать новую организацию' },
                  ]}
                />
                {companyId === 'custom' && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Название ООО или ИП"
                      value={customCompanyName}
                      onChange={(e) => setCustomCompanyName(e.target.value)}
                      className="h-10 rounded-lg border border-[var(--line-strong)] px-3 text-[14px]"
                    />
                    <input
                      type="text"
                      placeholder="ИНН (10 или 12 цифр)"
                      value={customInn}
                      onChange={(e) => setCustomInn(e.target.value)}
                      className="h-10 rounded-lg border border-[var(--line-strong)] px-3 text-[14px] tabular-nums"
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Delivery */}
          <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">Способ получения</h2>
            <div className="mt-4 space-y-2.5 text-[14px]">
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--line)] p-3.5 hover:border-[var(--line-strong)]">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === 'courier_msk'}
                  onChange={() => setDeliveryMethod('courier_msk')}
                  className="mt-0.5 accent-[var(--brand-deep)]"
                />
                <span>
                  <strong className="block text-[var(--ink)]">Доставка курьером по Москве и МО</strong>
                  <span className="text-[13px] text-[var(--ink-muted)]">
                    От 10 000 ₽ в пределах МКАД бесплатно, до 10 000 ₽ составляет 500 ₽.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--line)] p-3.5 hover:border-[var(--line-strong)]">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === 'pickup'}
                  onChange={() => setDeliveryMethod('pickup')}
                  className="mt-0.5 accent-[var(--brand-deep)]"
                />
                <span>
                  <strong className="block text-[var(--ink)]">Самовывоз со склада в Реутове (бесплатно)</strong>
                  <span className="text-[13px] text-[var(--ink-muted)]">
                    {COMPANY.actualAddress}, {COMPANY.hoursMain}.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--line)] p-3.5 hover:border-[var(--line-strong)]">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === 'tk_russia'}
                  onChange={() => setDeliveryMethod('tk_russia')}
                  className="mt-0.5 accent-[var(--brand-deep)]"
                />
                <span>
                  <strong className="block text-[var(--ink)]">Транспортной компанией по России</strong>
                  <span className="text-[13px] text-[var(--ink-muted)]">
                    Деловые Линии, ПЭК, СДЭК. Отгрузка до терминала ежедневно с 11:00 до 23:00.
                  </span>
                </span>
              </label>
            </div>

            {deliveryMethod !== 'pickup' && (
              <div className="mt-4">
                <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Адрес доставки или терминал ТК
                </label>
                <input
                  type="text"
                  value={selectedAddress}
                  onChange={(e) => setSelectedAddress(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--line-strong)] px-3 text-[14px] focus:border-[var(--brand-deep)] focus:outline-none"
                />
                {addresses.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 text-[13px]">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedAddress(`${a.city}, ${a.street}`)}
                        className="text-[var(--brand-deep)] hover:underline"
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Payment */}
          <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">Оплата</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 text-[14px]">
              {(
                [
                  ['sbp', 'СБП (по QR-коду)', 'Электронный чек на email'],
                  ['card', 'Банковская карта РФ', 'Мир, Visa, MasterCard'],
                  ['invoice', 'Безналичный счёт', 'С НДС 22% и УПД для ООО и ИП'],
                  ['cash', 'Наличными при получении', 'Чек у курьера или на складе'],
                ] as [PaymentMethod, string, string][]
              ).map(([m, title, sub]) => (
                <label
                  key={m}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3.5 ${
                    paymentMethod === m
                      ? 'border-[var(--brand-deep)] bg-[var(--brand-soft)]/50'
                      : 'border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === m}
                    onChange={() => setPaymentMethod(m)}
                    className="mt-0.5 accent-[var(--brand-deep)]"
                  />
                  <span>
                    <strong className="block text-[var(--ink)]">{title}</strong>
                    <span className="text-[13px] text-[var(--ink-muted)]">{sub}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Separate RF legal consents (152-ФЗ / 156-ФЗ / 38-ФЗ / ЗоЗПП) */}
          <section className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">Обязательные согласия и уведомления</h2>
            <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
              В соответствии с поправками к ст. 9 ФЗ № 152-ФЗ (с 01.09.2025) согласие на обработку ПДн оформляется отдельным документом и не объединяется с офертой или рассылками.
            </p>
            <div className="mt-4 space-y-3 text-[13px] leading-snug text-[var(--ink-secondary)]">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consentPdn}
                  onChange={(e) => setConsentPdn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--brand-deep)]"
                />
                <span>
                  Обязательно: даю{' '}
                  <button
                    type="button"
                    onClick={() => navigate('legal', { legalDoc: 'consent-pdn' })}
                    className="font-medium text-[var(--brand-deep)] underline"
                  >
                    отдельное согласие на обработку персональных данных
                  </button>{' '}
                  (ФЗ № 152-ФЗ, хранение баз данных в РФ).
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consentOffer}
                  onChange={(e) => setConsentOffer(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--brand-deep)]"
                />
                <span>
                  Обязательно: ознакомлен с{' '}
                  <button
                    type="button"
                    onClick={() => navigate('legal', { legalDoc: 'offer' })}
                    className="font-medium text-[var(--brand-deep)] underline"
                  >
                    публичной офертой
                  </button>{' '}
                  и{' '}
                  <button
                    type="button"
                    onClick={() => navigate('legal', { legalDoc: 'warranty' })}
                    className="font-medium text-[var(--brand-deep)] underline"
                  >
                    правилами возврата 7 дней для физлиц
                  </button>{' '}
                  (ст. 26.1 ЗоЗПП).
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consentMarketing}
                  onChange={(e) => setConsentMarketing(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--brand-deep)]"
                />
                <span>
                  Необязательно: даю{' '}
                  <button
                    type="button"
                    onClick={() => navigate('legal', { legalDoc: 'consent-marketing' })}
                    className="font-medium text-[var(--ink)] underline"
                  >
                    согласие на получение акций и новостей
                  </button>{' '}
                  по email (ФЗ № 38-ФЗ «О рекламе»).
                </span>
              </label>
            </div>

            {errorMsg && (
              <p className="mt-4 rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-[13px] font-medium text-[var(--danger)]">
                {errorMsg}
              </p>
            )}
          </section>
        </div>

        {/* Sticky summary */}
        <aside className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
          <h2 className="text-[17px] font-semibold text-[var(--ink)]">Состав заказа</h2>
          <ul className="mt-4 divide-y divide-[var(--line)] text-[13px]">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between gap-3 py-2.5">
                <span className="text-[var(--ink-secondary)]">
                  {product.shortName} × {quantity}
                </span>
                <span className="shrink-0 font-medium text-[var(--ink)] tabular-nums">
                  {formatRub(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-[var(--line)] pt-3 text-[14px] tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Доставка</dt>
              <dd>{deliveryCost === 0 ? 'Бесплатно' : formatRub(deliveryCost)}</dd>
            </div>
            <div className="flex justify-between text-[18px] font-bold">
              <dt>Итого</dt>
              <dd>{formatRub(total)}</dd>
            </div>
            <div className="flex justify-between text-[13px] text-[var(--ink-muted)]">
              <dt>В т.ч. НДС 22% (22/122)</dt>
              <dd>{formatRub(vatAmount)}</dd>
            </div>
          </dl>
          <button
            type="submit"
            className="ui-btn mt-5 h-12 w-full rounded-lg bg-[var(--brand-deep)] text-[15px] font-semibold text-white hover:bg-[#006811]"
          >
            {paymentMethod === 'invoice' ? 'Выставить счёт и оформить' : 'Подтвердить заказ'}
          </button>
        </aside>
      </form>
    </div>
  );
}
