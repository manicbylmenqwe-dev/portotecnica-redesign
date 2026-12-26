import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Download,
  FileText,
  GitCompareArrows,
  Heart,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent, calcVat22, formatRub } from '../utils/format';
import { ProductCard } from './ProductCard';

type ProductTab = 'specs' | 'desc' | 'docs' | 'reviews' | 'delivery';

export function ProductDetailView() {
  const {
    activeProductId,
    cart,
    compareIds,
    favoriteIds,
    addToCart,
    updateCartQty,
    toggleCompare,
    toggleFavorite,
    navigate,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<ProductTab>('specs');

  const product = PRODUCTS.find((p) => p.id === activeProductId) ?? PRODUCTS[0];
  const category = CATEGORIES.find((c) => c.id === product.categoryId);
  const cartItem = cart.find((item) => item.productId === product.id);
  const isCompared = compareIds.includes(product.id);
  const isFavorite = favoriteIds.includes(product.id);
  const discount = calcDiscountPercent(product.price, product.oldPrice);

  const related = useMemo(
    () =>
      product.relatedIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [product],
  );

  const specGroups = useMemo(() => {
    const groups: Record<string, typeof product.specs> = {};
    product.specs.forEach((s) => {
      if (!groups[s.group]) groups[s.group] = [];
      groups[s.group].push(s);
    });
    return Object.entries(groups);
  }, [product]);

  const handleInvoiceQuick = () => {
    if (!cartItem) {
      addToCart(product.id, 1);
    }
    navigate('checkout');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Breadcrumbs */}
      <nav aria-label="Навигационная цепочка" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[var(--ink-muted)]">
        <button type="button" onClick={() => navigate('home')} className="hover:text-[var(--ink)]">
          Главная
        </button>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <button type="button" onClick={() => navigate('catalog', { categoryId: 'all' })} className="hover:text-[var(--ink)]">
          Каталог
        </button>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            <button
              type="button"
              onClick={() => navigate('catalog', { categoryId: category.id })}
              className="hover:text-[var(--ink)]"
            >
              {category.name}
            </button>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[var(--ink)]">{product.shortName}</span>
      </nav>

      {/* Top 2-col product stage */}
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        {/* Image frame */}
        <div className="relative flex aspect-[4/3] items-center justify-center rounded-xl border border-[var(--line)] bg-white p-8 sm:p-12">
          <img
            src={product.image}
            alt={product.name}
            className="max-h-full max-w-full object-contain mix-blend-multiply"
          />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-[4px] bg-[var(--danger)] px-2 py-1 text-[13px] font-semibold leading-none text-white tabular-nums">
              Скидка {discount}%
            </span>
          )}
        </div>

        {/* Buy box */}
        <div className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--ink-muted)] tabular-nums">
            <span>
              {product.brand}, {product.country}
            </span>
            <span>Артикул: {product.sku}</span>
          </div>

          <h1
            className="mt-2 font-semibold tracking-[-0.02em] text-[var(--ink)]"
            style={{ fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)', lineHeight: 1.2 }}
          >
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[13px]">
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] hover:text-[var(--brand-deep)] tabular-nums"
            >
              <Star className="h-4 w-4 fill-[#d97706] text-[#d97706]" strokeWidth={1.5} />
              {product.rating.toFixed(1).replace('.', ',')}
              <span className="font-normal text-[var(--ink-muted)]">({product.reviewCount} отзывов)</span>
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              className={`inline-flex items-center gap-1.5 ${
                isCompared ? 'font-medium text-[var(--brand-deep)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" strokeWidth={1.5} />
              {isCompared ? 'В сравнении' : 'Сравнить'}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className={`inline-flex items-center gap-1.5 ${
                isFavorite ? 'font-medium text-[var(--danger)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={1.5} />
              {isFavorite ? 'В избранном' : 'В избранное'}
            </button>
          </div>

          {/* Price block */}
          <div className="mt-5 border-t border-[var(--line)] pt-5">
            {product.oldPrice && (
              <div className="text-[14px] text-[var(--ink-muted)] line-through tabular-nums">
                {formatRub(product.oldPrice)}
              </div>
            )}
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-[32px] font-bold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums">
                {formatRub(product.price)}
              </span>
              <span className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                включая НДС 22% ({formatRub(calcVat22(product.price))})
              </span>
            </div>
            <p
              className={`mt-2 text-[14px] font-medium ${
                product.stockStatus === 'in_stock'
                  ? 'text-[var(--brand-deep)]'
                  : product.stockStatus === 'low_stock'
                    ? 'text-[var(--warning)]'
                    : 'text-[var(--ink-muted)]'
              }`}
            >
              {product.stockStatus === 'in_stock'
                ? `В наличии, ${product.stockQty} шт. (${product.warehouseLabel})`
                : product.stockStatus === 'low_stock'
                  ? `Осталось ${product.stockQty} шт. (${product.warehouseLabel})`
                  : product.warehouseLabel}
            </p>
          </div>

          {/* Primary actions */}
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            {cartItem ? (
              <div className="flex h-12 w-full shrink-0 items-center justify-between rounded-lg border border-[var(--brand-deep)] bg-[var(--brand-soft)] px-3 sm:w-auto sm:flex-1">
                <button
                  type="button"
                  onClick={() => navigate('cart')}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--brand-deep)]"
                >
                  <Check className="h-4 w-4" strokeWidth={2} />
                  Перейти в корзину
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, cartItem.quantity - 1)}
                    className="h-8 w-8 rounded bg-white text-[16px] font-medium"
                  >
                    -
                  </button>
                  <span className="min-w-[24px] text-center text-[15px] font-semibold tabular-nums">
                    {cartItem.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, cartItem.quantity + 1)}
                    className="h-8 w-8 rounded bg-white text-[16px] font-medium"
                  >
                    +
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product.id, 1)}
                className="ui-btn inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--brand-deep)] px-5 text-[15px] font-semibold text-white hover:bg-[#006811] sm:w-auto sm:flex-1"
              >
                <ShoppingCart className="h-4 w-4" strokeWidth={1.7} />
                Добавить в корзину
              </button>
            )}
            <button
              type="button"
              onClick={handleInvoiceQuick}
              className="ui-btn inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--line-strong)] bg-white px-5 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--ink)] sm:w-auto"
            >
              <FileText className="h-4 w-4" strokeWidth={1.6} />
              Счёт для юрлица
            </button>
          </div>

          {/* Key facts & ЗоЗПП ст. 10 compliance */}
          <div className="mt-6 space-y-2.5 border-t border-[var(--line)] pt-5 text-[13px] text-[var(--ink-secondary)]">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.6} />
              <span>
                {product.price >= COMPANY.freeDeliveryThresholdMsk
                  ? `Бесплатная доставка по Москве от 10 000 ₽, самовывоз: ${COMPANY.pickupAddressShort}.`
                  : `Доставка по Москве 500 ₽ (от 10 000 ₽ бесплатно), самовывоз: ${COMPANY.pickupAddressShort}.`}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.6} />
              <span>
                Гарантия {product.warrantyMonths} мес. Срок службы {product.serviceLifeYears} г. Возврат для физлиц 7 дней согласно закону.
              </span>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--line)] pt-4 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[var(--ink-muted)]">Изготовитель</dt>
              <dd className="text-[var(--ink)]">{product.manufacturer}</dd>
            </div>
            <div>
              <dt className="text-[var(--ink-muted)]">Сертификация</dt>
              <dd className="text-[var(--ink)]">{product.certification}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[var(--ink-muted)]">Импортёр и продавец</dt>
              <dd className="text-[var(--ink)]">{product.importer}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 rounded-xl border border-[var(--line)] bg-white">
        <div
          role="tablist"
          aria-label="Сведения о товаре"
          className="flex overflow-x-auto border-b border-[var(--line)] px-4 sm:px-6 no-scrollbar"
        >
          {(
            [
              ['specs', 'Характеристики'],
              ['desc', 'Описание и комплект'],
              ['docs', 'Документы и деталировка'],
              ['reviews', `Отзывы (${product.reviews.length})`],
              ['delivery', 'Доставка и возврат'],
            ] as [ProductTab, string][]
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`ui-btn relative shrink-0 px-4 py-4 text-[14px] ${
                  active ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] ${
                    active ? 'bg-[var(--brand-deep)]' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-7">
          {activeTab === 'specs' && (
            <div className="space-y-6">
              {specGroups.map(([groupName, rows]) => (
                <div key={groupName}>
                  <h2 className="mb-3 text-[15px] font-semibold text-[var(--ink)]">{groupName}</h2>
                  <dl className="divide-y divide-[var(--line)] border-t border-[var(--line)] text-[14px]">
                    {rows.map((row) => (
                      <div key={row.label} className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[1fr_1fr]">
                        <dt className="text-[var(--ink-muted)]">{row.label}</dt>
                        <dd className="font-medium text-[var(--ink)] tabular-nums">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'desc' && (
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--ink)]">Назначение и особенности</h2>
                <p className="mt-2.5 max-w-[65ch] text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  {product.description}
                </p>
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--ink)]">Комплектация</h2>
                <ul className="mt-2.5 divide-y divide-[var(--line)] text-[14px] text-[var(--ink-secondary)]">
                  {product.kitContents.map((item) => (
                    <li key={item} className="py-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="space-y-3">
              {product.documents.map((d) => (
                <div
                  key={d.title}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-4 py-3"
                >
                  <div>
                    <p className="text-[14px] font-medium text-[var(--ink)]">{d.title}</p>
                    <p className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                      {d.type}, {d.size}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast(`Файл «${d.title}» запрашивается со склада документации`)}
                    className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-white px-3.5 text-[13px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)]"
                  >
                    <Download className="h-4 w-4" strokeWidth={1.6} />
                    Запросить файл
                  </button>
                </div>
              ))}
              <p className="pt-2 text-[13px] text-[var(--ink-muted)]">
                Актуальная исходная карточка на текущем сайте:{' '}
                <a
                  href={product.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--brand-deep)] underline"
                >
                  portotecnica.su
                </a>
              </p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {product.reviews.length === 0 ? (
                <p className="text-[14px] text-[var(--ink-secondary)]">
                  По этой модели пока нет опубликованных отзывов с подтверждённой покупкой. Вы можете оставить отзыв в разделе «Заказы» личного кабинета после получения оборудования.
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <article key={rev.id} className="rounded-lg border border-[var(--line)] bg-[var(--bg)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <div>
                        <span className="font-semibold text-[var(--ink)]">{rev.author}</span>
                        {rev.company && (
                          <span className="ml-2 text-[var(--ink-muted)]">{rev.company}</span>
                        )}
                      </div>
                      <span className="text-[var(--ink-muted)] tabular-nums">{rev.date}</span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                      <p>
                        <strong className="text-[var(--ink)]">Плюсы:</strong> {rev.pros}
                      </p>
                      <p>
                        <strong className="text-[var(--ink)]">Минусы:</strong> {rev.cons}
                      </p>
                      <p>{rev.comment}</p>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="grid gap-6 md:grid-cols-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--ink)]">Доставка и оплата</h2>
                <p className="mt-2">
                  Бесплатная доставка по Москве от 10 000 ₽ на следующий рабочий день. Отгрузка в регионы РФ через Деловые Линии, ПЭК и СДЭК. Оплата по СБП, картой РФ, наличными или по счёту с НДС 22% (с электронным чеком при расчёте).
                </p>
                <button
                  type="button"
                  onClick={() => navigate('legal', { legalDoc: 'delivery-rules' })}
                  className="mt-3 font-medium text-[var(--brand-deep)] underline"
                >
                  Полные правила доставки и оплаты
                </button>
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--ink)]">Гарантия и возврат</h2>
                <p className="mt-2">
                  Физические лица вправе вернуть товар надлежащего качества в течение 7 календарных дней после получения при сохранении упаковки и товарного вида. Гарантийная диагностика проводится в Реутове до 2 рабочих дней.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('legal', { legalDoc: 'warranty' })}
                  className="mt-3 font-medium text-[var(--brand-deep)] underline"
                >
                  Подробнее о гарантии и возврате
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h2
              className="font-semibold tracking-[-0.02em] text-[var(--ink)]"
              style={{ fontSize: 'var(--text-section)' }}
            >
              Совместимые товары и расходники
            </h2>
            <button
              type="button"
              onClick={() => navigate('legal', { legalDoc: 'recommendations' })}
              className="self-start text-[13px] text-[var(--ink-muted)] hover:underline sm:self-auto"
            >
              Как формируются подборки
            </button>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
