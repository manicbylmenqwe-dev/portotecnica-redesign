import { useState } from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { calcVat22, formatRub, pluralRu } from '../utils/format';

export function CartView() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, clearCart, toggleFavorite, favoriteIds, navigate, showToast } =
    useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const items = cart
    .map((ci) => {
      const product = PRODUCTS.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const discount = promoApplied ? Math.round(cartSubtotal * 0.05) : 0;
  const discountedTotal = Math.max(0, cartSubtotal - discount);
  const freeLeft = Math.max(0, COMPANY.freeDeliveryThresholdMsk - discountedTotal);
  const freeShare = Math.min(100, Math.round((discountedTotal / COMPANY.freeDeliveryThresholdMsk) * 100));
  const deliveryCost = discountedTotal >= COMPANY.freeDeliveryThresholdMsk || discountedTotal === 0 ? 0 : COMPANY.deliveryMskBasePrice;
  const grandTotal = discountedTotal + deliveryCost;

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'PORTO5') {
      setPromoApplied(true);
      showToast('Применён промокод PORTO5: скидка 5%');
    } else {
      showToast('Промокод не найден. Попробуйте PORTO5');
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
            style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}
          >
            Корзина
          </h1>
          <p className="mt-1 text-[14px] text-[var(--ink-secondary)] tabular-nums">
            {items.reduce((s, i) => s + i.quantity, 0)}{' '}
            {pluralRu(
              items.reduce((s, i) => s + i.quantity, 0),
              'единица товара',
              'единицы товара',
              'единиц товара',
            )}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 text-[14px] text-[var(--ink-muted)] hover:text-[var(--danger)]"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
            Очистить корзину
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--line)] bg-white p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--ink-muted)]" strokeWidth={1.4} />
          <p className="mt-3 text-[17px] font-semibold text-[var(--ink)]">Ваша корзина пуста</p>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Перейдите в каталог, чтобы подобрать мойки высокого давления, пылесосы, запчасти или химию.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalog', { categoryId: 'all' })}
            className="ui-btn mt-5 h-11 rounded-lg bg-[var(--brand-deep)] px-6 text-[14px] font-semibold text-white"
          >
            Открыть каталог
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          {/* Items */}
          <div className="space-y-3">
            {items.map(({ product, quantity }) => {
              const isFav = favoriteIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--line)] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: product.id })}
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-[#fbfcfb] p-2"
                  >
                    <img
                      src={product.image}
                      alt={product.shortName}
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                      {product.brand}, арт. {product.sku}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: product.id })}
                      className="mt-0.5 block text-left text-[15px] font-semibold text-[var(--ink)] hover:text-[var(--brand-deep)]"
                    >
                      {product.name}
                    </button>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-[13px]">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(product.id)}
                        className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-[var(--danger)] text-[var(--danger)]' : ''}`} strokeWidth={1.6} />
                        {isFav ? 'В избранном' : 'Отложить'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Удалить
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[var(--line)] pt-3 sm:border-t-0 sm:pt-0">
                    <div className="inline-flex h-9 items-center overflow-hidden rounded-lg border border-[var(--line-strong)]">
                      <button
                        type="button"
                        aria-label="Уменьшить количество"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="h-full px-3 text-[15px] hover:bg-[var(--bg)]"
                      >
                        -
                      </button>
                      <span className="min-w-[28px] text-center text-[14px] font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Увеличить количество"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="h-full px-3 text-[15px] hover:bg-[var(--bg)]"
                      >
                        +
                      </button>
                    </div>

                    <div className="min-w-[110px] text-right tabular-nums">
                      <div className="text-[17px] font-bold text-[var(--ink)]">
                        {formatRub(product.price * quantity)}
                      </div>
                      {quantity > 1 && (
                        <div className="text-[13px] text-[var(--ink-muted)]">
                          {formatRub(product.price)} / шт.
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Summary */}
          <aside className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">Итого по заказу</h2>

            {/* Honest free-delivery progress bar */}
            <div className="mt-4 rounded-lg bg-[var(--bg)] p-3.5 text-[13px]">
              <p className="text-[var(--ink-secondary)] tabular-nums">
                {freeLeft === 0
                  ? 'Бесплатная доставка по Москве активирована'
                  : `До бесплатной доставки по Москве: ${formatRub(freeLeft)}`}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--line-strong)]">
                <div
                  className="h-full bg-[var(--brand-deep)] transition-[width] duration-300"
                  style={{ width: `${freeShare}%` }}
                />
              </div>
            </div>

            <form onSubmit={handlePromo} className="mt-4 flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Промокод (PORTO5)"
                aria-label="Промокод"
                className="h-9 flex-1 rounded-lg border border-[var(--line-strong)] px-3 text-[13px] focus:border-[var(--brand-deep)] focus:outline-none"
              />
              <button
                type="submit"
                className="ui-btn h-9 rounded-lg border border-[var(--line-strong)] px-3 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                Применить
              </button>
            </form>

            <dl className="mt-5 space-y-2.5 border-t border-[var(--line)] pt-4 text-[14px] tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Товары</dt>
                <dd className="text-[var(--ink)]">{formatRub(cartSubtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[var(--brand-deep)]">
                  <dt>Скидка по промокоду PORTO5</dt>
                  <dd>-{formatRub(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Доставка по Москве</dt>
                <dd className="text-[var(--ink)]">{deliveryCost === 0 ? 'Бесплатно' : formatRub(deliveryCost)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--line)] pt-3 text-[18px] font-bold">
                <dt>К оплате</dt>
                <dd>{formatRub(grandTotal)}</dd>
              </div>
              <div className="flex justify-between text-[13px] text-[var(--ink-muted)]">
                <dt>В т.ч. НДС 22% (22/122)</dt>
                <dd>{formatRub(calcVat22(grandTotal))}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="ui-btn mt-5 h-12 w-full rounded-lg bg-[var(--brand-deep)] text-[15px] font-semibold text-white hover:bg-[#006811]"
            >
              Перейти к оформлению
            </button>
            <p className="mt-3 text-[13px] leading-snug text-[var(--ink-muted)]">
              Оплата через СБП, картой РФ, наличными или по безналичному счёту для юрлиц. Формируется электронный чек.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
