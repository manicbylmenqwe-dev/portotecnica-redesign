import { ShoppingCart } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export function FavoritesView() {
  const { favoriteIds, addToCart, navigate, showToast } = useStore();
  const items = PRODUCTS.filter((p) => favoriteIds.includes(p.id));

  const addAll = () => {
    items.forEach((p) => addToCart(p.id, 1));
    showToast(`Добавлено позиций в корзину: ${items.length}`);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
            style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}
          >
            Избранное
          </h1>
          <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
            Сохранённые модели для повторного заказа или согласования с отделом снабжения.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={addAll}
            className="ui-btn inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--brand-deep)] px-4 text-[14px] font-medium text-white hover:bg-[#006811]"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.6} />
            Добавить все в корзину
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--line)] bg-white p-10 text-center">
          <p className="text-[16px] font-semibold text-[var(--ink)]">В избранном пока пусто</p>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Отмечайте нужные позиции в каталоге, чтобы не потерять артикулы.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalog', { categoryId: 'all' })}
            className="ui-btn mt-5 h-10 rounded-lg bg-[var(--ink)] px-5 text-[14px] font-medium text-white"
          >
            Открыть каталог
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
