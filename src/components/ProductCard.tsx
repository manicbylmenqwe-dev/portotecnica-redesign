import { Check, Eye, GitCompareArrows, Heart, ShoppingCart, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { calcDiscountPercent, formatRub } from '../utils/format';

interface ProductCardProps {
  product: Product;
  mode?: 'grid' | 'list';
}

export function ProductCard({ product, mode = 'grid' }: ProductCardProps) {
  const { cart, compareIds, favoriteIds, addToCart, updateCartQty, toggleCompare, toggleFavorite, navigate, setQuickViewProductId } =
    useStore();

  const cartItem = cart.find((item) => item.productId === product.id);
  const isCompared = compareIds.includes(product.id);
  const isFavorite = favoriteIds.includes(product.id);
  const discount = calcDiscountPercent(product.price, product.oldPrice);

  const stockText =
    product.stockStatus === 'in_stock'
      ? `В наличии, ${product.stockQty} шт.`
      : product.stockStatus === 'low_stock'
        ? `Осталось ${product.stockQty} шт.`
        : product.warehouseLabel;

  const stockColor =
    product.stockStatus === 'in_stock'
      ? 'text-[var(--brand-deep)]'
      : product.stockStatus === 'low_stock'
        ? 'text-[var(--warning)]'
        : 'text-[var(--ink-muted)]';

  if (mode === 'list') {
    return (
      <article className="ui-card rounded-xl border border-[var(--line)] bg-white p-2.5 sm:flex sm:items-center sm:gap-5 sm:p-4">
        {/* Mobile compact horizontal row (~110px tall), desktop expands to full row */}
        <div className="flex items-start gap-3 sm:contents">
          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-lg bg-[#fbfcfb] p-1.5 sm:h-32 sm:w-36 sm:p-3"
          >
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain mix-blend-multiply"
            />
            {discount > 0 && (
              <span className="absolute left-1 top-1 rounded-[4px] bg-[var(--danger)] px-1 py-0.5 text-[10px] font-semibold leading-none text-white tabular-nums sm:left-2 sm:top-2 sm:px-1.5 sm:text-[12px]">
                -{discount}%
              </span>
            )}
          </button>

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:block">
            <div className="flex items-start justify-between gap-2 sm:block">
              <div className="min-w-0 flex-1">
                <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--ink-muted)] tabular-nums sm:flex">
                  <span>{product.brand}</span>
                  <span>Арт. {product.sku}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--ink-secondary)]">
                    <Star className="h-3.5 w-3.5 fill-[#d97706] text-[#d97706]" strokeWidth={1.5} />
                    {product.rating.toFixed(1).replace('.', ',')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: product.id })}
                  className="line-clamp-2 block text-left text-[13px] font-semibold leading-snug text-[var(--ink)] hover:text-[var(--brand-deep)] sm:mt-1 sm:line-clamp-none sm:text-[15px]"
                >
                  {product.shortName}
                  <span className="hidden sm:inline"> ({product.sku})</span>
                </button>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--ink-muted)] tabular-nums sm:hidden">
                  <span className="inline-flex items-center gap-0.5 text-[var(--ink-secondary)]">
                    <Star className="h-3 w-3 fill-[#d97706] text-[#d97706]" strokeWidth={1.5} />
                    {product.rating.toFixed(1).replace('.', ',')}
                  </span>
                  <span className="truncate">{product.highlights[0]}</span>
                </div>
              </div>

              {/* Mobile compact icon actions */}
              <div className="flex shrink-0 items-center gap-0.5 sm:hidden">
                <button
                  type="button"
                  aria-label={isCompared ? 'Убрать из сравнения' : 'Сравнить'}
                  onClick={() => toggleCompare(product.id)}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${
                    isCompared ? 'text-[var(--brand-deep)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  <GitCompareArrows className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                  onClick={() => toggleFavorite(product.id)}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${
                    isFavorite ? 'text-[var(--danger)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            {/* Desktop specs & labeled actions */}
            <p className="mt-1.5 hidden text-[13px] leading-relaxed text-[var(--ink-secondary)] tabular-nums sm:block">
              {product.specs
                .slice(0, 4)
                .map((s) => `${s.label}: ${s.value}`)
                .join(', ')}
            </p>
            <div className="mt-3 hidden flex-wrap items-center gap-4 text-[13px] sm:flex">
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                className={`inline-flex items-center gap-1.5 ${
                  isCompared ? 'font-medium text-[var(--brand-deep)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <GitCompareArrows className="h-4 w-4" strokeWidth={1.5} />
                {isCompared ? 'В сравнении' : 'Сравнить'}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                className={`inline-flex items-center gap-1.5 ${
                  isFavorite ? 'font-medium text-[var(--danger)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={1.5} />
                {isFavorite ? 'В избранном' : 'В избранное'}
              </button>
            </div>

            {/* Mobile compact bottom row (price + action) */}
            <div className="flex items-center justify-between gap-2 sm:hidden">
              <div className="min-w-0 leading-tight tabular-nums">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[15px] font-bold text-[var(--ink)]">{formatRub(product.price)}</span>
                  {product.oldPrice && (
                    <span className="text-[11px] text-[var(--ink-muted)] line-through">{formatRub(product.oldPrice)}</span>
                  )}
                </div>
                <span className={`block truncate text-[11px] font-medium ${stockColor}`}>{stockText}</span>
              </div>

              {cartItem ? (
                <div className="inline-flex h-8 shrink-0 items-center overflow-hidden rounded-lg border border-[var(--brand-deep)] bg-white">
                  <button
                    type="button"
                    aria-label="Уменьшить количество"
                    onClick={() => updateCartQty(product.id, cartItem.quantity - 1)}
                    className="h-full px-2 text-[14px] font-medium text-[var(--ink)]"
                  >
                    -
                  </button>
                  <span className="min-w-[20px] text-center text-[12px] font-semibold tabular-nums">
                    {cartItem.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Увеличить количество"
                    onClick={() => updateCartQty(product.id, cartItem.quantity + 1)}
                    className="h-full px-2 text-[14px] font-medium text-[var(--ink)]"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addToCart(product.id, 1)}
                  className="ui-btn inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[var(--brand-deep)] px-2.5 text-[12px] font-medium text-white hover:bg-[#006811]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" strokeWidth={1.7} />
                  В корзину
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop right price/CTA column */}
        <div className="hidden w-48 shrink-0 flex-col items-end gap-3 border-l border-[var(--line)] pl-5 sm:flex">
          <div className="text-right">
            {product.oldPrice && (
              <div className="text-[13px] text-[var(--ink-muted)] line-through tabular-nums">
                {formatRub(product.oldPrice)}
              </div>
            )}
            <div className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {formatRub(product.price)}
            </div>
            <div className={`mt-0.5 text-[13px] font-medium ${stockColor}`}>{stockText}</div>
          </div>

          {cartItem ? (
            <div className="inline-flex h-10 items-center overflow-hidden rounded-lg border border-[var(--brand-deep)] bg-white">
              <button
                type="button"
                aria-label="Уменьшить количество"
                onClick={() => updateCartQty(product.id, cartItem.quantity - 1)}
                className="h-full px-3 text-[16px] font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                -
              </button>
              <span className="min-w-[28px] text-center text-[14px] font-semibold tabular-nums">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                aria-label="Увеличить количество"
                onClick={() => updateCartQty(product.id, cartItem.quantity + 1)}
                className="h-full px-3 text-[16px] font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product.id, 1)}
              className="ui-btn inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--brand-deep)] px-4 text-[14px] font-medium text-white hover:bg-[#006811]"
            >
              <ShoppingCart className="h-4 w-4" strokeWidth={1.6} />
              В корзину
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="ui-card flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-4">
      {/* Image stage */}
      <div className="group/img relative overflow-hidden rounded-lg">
        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-[#fbfcfb] p-4"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="ui-card-img max-h-full max-w-full object-contain mix-blend-multiply"
          />
        </button>

        <button
          type="button"
          onClick={() => setQuickViewProductId(product.id)}
          className="ui-btn hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-strong)] bg-white/95 px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink)] shadow-sm opacity-0 transition-opacity duration-200 group-hover/img:opacity-100 focus-visible:opacity-100 absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap hover:border-[var(--brand-deep)] hover:text-[var(--brand-deep)]"
        >
          <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
          Быстрый просмотр
        </button>

        {discount > 0 && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-[4px] bg-[var(--danger)] px-1.5 py-0.5 text-[12px] font-semibold leading-none text-white tabular-nums">
            -{discount}%
          </span>
        )}

        <div className="absolute right-2 top-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
            className={`ui-btn inline-flex h-8 w-8 items-center justify-center rounded-md border bg-white/95 ${
              isFavorite
                ? 'border-[var(--danger)]/30 text-[var(--danger)]'
                : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={isCompared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
            className={`ui-btn inline-flex h-8 w-8 items-center justify-center rounded-md border bg-white/95 ${
              isCompared
                ? 'border-[var(--brand-deep)]/40 text-[var(--brand-deep)]'
                : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <GitCompareArrows className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Meta line */}
      <div className="mt-3 flex items-center justify-between gap-2 text-[13px] text-[var(--ink-muted)] tabular-nums">
        <span className="truncate">Арт. {product.sku}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[var(--ink-secondary)]">
          <Star className="h-3.5 w-3.5 fill-[#d97706] text-[#d97706]" strokeWidth={1.5} />
          {product.rating.toFixed(1).replace('.', ',')}
        </span>
      </div>

      {/* Title */}
      <button
        type="button"
        onClick={() => navigate('product', { productId: product.id })}
        className="mt-1.5 line-clamp-2 min-h-[42px] text-left text-[15px] font-medium leading-snug text-[var(--ink)] hover:text-[var(--brand-deep)]"
      >
        {product.shortName}
      </button>

      {/* Compact spec summary */}
      <p className="mt-1.5 line-clamp-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
        {product.highlights.slice(0, 3).join(', ')}
      </p>

      {/* Price & action pinned to bottom */}
      <div className="mt-auto pt-4">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <div>
            <div className="text-[19px] font-bold leading-tight tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {formatRub(product.price)}
            </div>
            {product.oldPrice ? (
              <div className="text-[13px] text-[var(--ink-muted)] line-through tabular-nums">
                {formatRub(product.oldPrice)}
              </div>
            ) : (
              <div className="text-[13px] text-[var(--ink-muted)]">с НДС 22%</div>
            )}
          </div>
          <span className={`text-right text-[13px] font-medium ${stockColor}`}>{stockText}</span>
        </div>

        {cartItem ? (
          <div className="flex h-10 items-center justify-between gap-2 rounded-lg border border-[var(--brand-deep)] bg-[var(--brand-soft)] px-2">
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="inline-flex items-center gap-1.5 pl-1 text-[13px] font-semibold text-[var(--brand-deep)]"
            >
              <Check className="h-4 w-4" strokeWidth={2} />
              В корзине
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Уменьшить"
                onClick={() => updateCartQty(product.id, cartItem.quantity - 1)}
                className="h-7 w-7 rounded bg-white text-[15px] font-medium text-[var(--ink)] hover:bg-[var(--surface-raised)]"
              >
                -
              </button>
              <span className="min-w-[20px] text-center text-[13px] font-semibold tabular-nums">
                {cartItem.quantity}
              </span>
              <button
                type="button"
                aria-label="Увеличить"
                onClick={() => updateCartQty(product.id, cartItem.quantity + 1)}
                className="h-7 w-7 rounded bg-white text-[15px] font-medium text-[var(--ink)] hover:bg-[var(--surface-raised)]"
              >
                +
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product.id, 1)}
            className="ui-btn inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[var(--line-strong)] bg-[var(--surface-raised)] text-[14px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)] hover:bg-[var(--brand-deep)] hover:text-white"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.6} />
            В корзину
          </button>
        )}
      </div>
    </article>
  );
}
