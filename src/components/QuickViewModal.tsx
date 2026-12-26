import { useEffect } from 'react';
import { Check, GitCompareArrows, Heart, ShoppingCart, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { calcDiscountPercent, formatRub } from '../utils/format';

export function QuickViewModal() {
  const {
    quickViewProductId,
    setQuickViewProductId,
    cart,
    compareIds,
    favoriteIds,
    addToCart,
    updateCartQty,
    toggleCompare,
    toggleFavorite,
    navigate,
  } = useStore();

  useEffect(() => {
    if (quickViewProductId === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProductId(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [quickViewProductId, setQuickViewProductId]);

  if (quickViewProductId === null) return null;
  const product = PRODUCTS.find((p) => p.id === quickViewProductId);
  if (!product) return null;

  const cartItem = cart.find((i) => i.productId === product.id);
  const isFav = favoriteIds.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const discount = calcDiscountPercent(product.price, product.oldPrice);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="backdrop-enter absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setQuickViewProductId(null)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Быстрый просмотр: ${product.shortName}`}
        className="modal-enter relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--line-strong)] bg-white shadow-2xl md:grid-cols-[0.95fr_1.05fr]"
      >
        <button
          type="button"
          onClick={() => setQuickViewProductId(null)}
          aria-label="Закрыть"
          className="ui-btn absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--bg)]"
        >
          <X className="h-4 w-4" strokeWidth={1.7} />
        </button>

        <div className="relative flex aspect-[4/3] items-center justify-center bg-[#fbfcfb] p-6 md:aspect-auto md:p-8">
          <img
            src={product.image}
            alt={product.name}
            className="max-h-72 max-w-full object-contain mix-blend-multiply"
          />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-[4px] bg-[var(--danger)] px-2 py-1 text-[12px] font-semibold leading-none text-white tabular-nums">
              -{discount}%
            </span>
          )}
        </div>

        <div className="flex flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-3 pr-8 text-[13px] text-[var(--ink-muted)] tabular-nums">
            <span>{product.brand}, {product.country}</span>
            <span>Арт. {product.sku}</span>
          </div>
          <h2 className="mt-1.5 pr-6 text-[20px] font-semibold leading-snug tracking-[-0.015em] text-[var(--ink)]">
            {product.name}
          </h2>
          <div className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-[var(--ink-secondary)] tabular-nums">
            <Star className="h-4 w-4 fill-[#d97706] text-[#d97706]" strokeWidth={1.5} />
            <span>{product.rating.toFixed(1).replace('.', ',')}</span>
            <span className="text-[var(--ink-muted)]">({product.reviewCount} отзывов)</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3 border-y border-[var(--line)] py-3 tabular-nums">
            <span className="text-[26px] font-bold tracking-[-0.025em] text-[var(--ink)]">
              {formatRub(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-[14px] text-[var(--ink-muted)] line-through">
                {formatRub(product.oldPrice)}
              </span>
            )}
            <span className="ml-auto text-[13px] font-medium text-[var(--brand-deep)]">
              {product.stockStatus === 'in_stock' ? `В наличии, ${product.stockQty} шт.` : product.warehouseLabel}
            </span>
          </div>

          <dl className="mt-4 divide-y divide-[var(--line)] text-[13px]">
            {product.specs.slice(0, 5).map((s) => (
              <div key={s.label} className="flex justify-between gap-3 py-1.5">
                <dt className="text-[var(--ink-muted)]">{s.label}</dt>
                <dd className="text-right font-medium text-[var(--ink)] tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto space-y-2.5 pt-5">
            {cartItem ? (
              <div className="flex h-11 items-center justify-between rounded-lg border border-[var(--brand-deep)] bg-[var(--brand-soft)] px-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuickViewProductId(null);
                    navigate('cart');
                  }}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--brand-deep)]"
                >
                  <Check className="h-4 w-4" strokeWidth={2} />
                  В корзине
                </button>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => updateCartQty(product.id, cartItem.quantity - 1)} className="h-7 w-7 rounded bg-white text-[15px] font-medium">-</button>
                  <span className="min-w-[22px] text-center text-[14px] font-semibold tabular-nums">{cartItem.quantity}</span>
                  <button type="button" onClick={() => updateCartQty(product.id, cartItem.quantity + 1)} className="h-7 w-7 rounded bg-white text-[15px] font-medium">+</button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product.id, 1)}
                className="ui-btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-deep)] text-[14px] font-semibold text-white hover:bg-[#006811]"
              >
                <ShoppingCart className="h-4 w-4" strokeWidth={1.7} />
                В корзину
              </button>
            )}

            <div className="flex items-center justify-between gap-2 text-[13px]">
              <button
                type="button"
                onClick={() => {
                  setQuickViewProductId(null);
                  navigate('product', { productId: product.id });
                }}
                className="font-medium text-[var(--brand-deep)] hover:underline"
              >
                Открыть полную карточку
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={`inline-flex items-center gap-1 ${isCompared ? 'font-medium text-[var(--brand-deep)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}
                >
                  <GitCompareArrows className="h-4 w-4" strokeWidth={1.6} />
                  Сравнить
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  className={`inline-flex items-center gap-1 ${isFav ? 'font-medium text-[var(--danger)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} strokeWidth={1.6} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
