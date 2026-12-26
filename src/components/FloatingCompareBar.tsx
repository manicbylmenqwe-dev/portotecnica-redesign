import { GitCompareArrows, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';

export function FloatingCompareBar() {
  const { compareIds, clearCompare, navigate, view, consents, quickViewProductId } = useStore();

  if (compareIds.length < 2) return null;
  if (quickViewProductId !== null) return null;
  if (['compare', 'cart', 'checkout', 'prototypes'].includes(view)) return null;
  if (!consents.cookieBannerAnswered) return null;

  const items = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="bar-enter fixed bottom-[72px] left-4 right-4 z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-xl border border-white/10 bg-[var(--dark-surface)] px-3.5 py-2.5 text-white shadow-[0_14px_36px_rgba(0,0,0,0.28)] lg:bottom-5"
      role="region"
      aria-label="Панель сравнения моделей"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="hidden -space-x-2 sm:flex">
          {items.slice(0, 3).map((p) => (
            <img
              key={p.id}
              src={p.image}
              alt={p.shortName}
              className="h-9 w-9 rounded-md border border-white/15 bg-white object-contain p-0.5"
            />
          ))}
        </div>
        <div className="min-w-0 text-[13px]">
          <span className="font-semibold tabular-nums">В сравнении: {items.length}</span>
          <span className="hidden text-[#b2bab5] sm:inline"> из 4 моделей</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('compare')}
          className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 text-[13px] font-semibold text-[#111912] hover:bg-[#19cf33]"
        >
          <GitCompareArrows className="h-4 w-4" strokeWidth={1.8} />
          Сравнить
        </button>
        <button
          type="button"
          onClick={clearCompare}
          aria-label="Очистить сравнение"
          className="ui-btn inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#b2bab5] hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>
    </div>
  );
}
