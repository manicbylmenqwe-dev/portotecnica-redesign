import { useMemo, useState } from 'react';
import { ShoppingCart, Trash2, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatRub } from '../utils/format';

export function CompareView() {
  const { compareIds, toggleCompare, clearCompare, addToCart, navigate } = useStore();
  const [onlyDiffs, setOnlyDiffs] = useState(false);

  const items = useMemo(
    () => compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [compareIds],
  );

  const allSpecLabels = useMemo(() => {
    const baseLabels = ['Цена', 'Производитель', 'Страна', 'Напряжение / привод', 'Гарантия'];
    const dynamic = new Set<string>();
    items.forEach((p) => p.specs.forEach((s) => dynamic.add(s.label)));
    return [...baseLabels, ...Array.from(dynamic)];
  }, [items]);

  const getValue = (product: (typeof items)[number], label: string): string => {
    if (label === 'Цена') return formatRub(product.price);
    if (label === 'Производитель') return product.brand;
    if (label === 'Страна') return product.country;
    if (label === 'Напряжение / привод') return product.voltage ?? 'не указано';
    if (label === 'Гарантия') return `${product.warrantyMonths} мес.`;
    return product.specs.find((s) => s.label === label)?.value ?? 'нет данных';
  };

  const visibleRows = useMemo(() => {
    if (!onlyDiffs || items.length < 2) return allSpecLabels;
    return allSpecLabels.filter((label) => {
      const vals = new Set(items.map((p) => getValue(p, label)));
      return vals.size > 1;
    });
  }, [allSpecLabels, items, onlyDiffs]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
            style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}
          >
            Сравнение моделей
          </h1>
          <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
            Можно сравнить до 4 позиций одновременно.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 text-[14px]">
            <label className="flex cursor-pointer items-center gap-2 text-[var(--ink)]">
              <input
                type="checkbox"
                checked={onlyDiffs}
                onChange={(e) => setOnlyDiffs(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--brand-deep)]"
              />
              Только различия
            </label>
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--danger)]"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.6} />
              Очистить
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--line)] bg-white p-10 text-center">
          <p className="text-[16px] font-semibold text-[var(--ink)]">Список сравнения пуст</p>
          <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
            Нажмите значок сравнения на карточках товаров, чтобы сопоставить давление, мощность и стоимость.
          </p>
          <button
            type="button"
            onClick={() => navigate('catalog', { categoryId: 'avd' })}
            className="ui-btn mt-5 h-10 rounded-lg bg-[var(--brand-deep)] px-5 text-[14px] font-medium text-white"
          >
            Перейти к мойкам ВД
          </button>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-[var(--line)] bg-white thin-scroll">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th className="w-56 p-4 align-bottom text-[13px] font-semibold text-[var(--ink-muted)]">
                  Характеристика
                </th>
                {items.map((p) => (
                  <th key={p.id} className="w-60 border-l border-[var(--line)] p-4 align-top font-normal">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        aria-label={`Убрать ${p.shortName}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                      >
                        <X className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: p.id })}
                      className="flex h-28 w-full items-center justify-center rounded-lg bg-[#fbfcfb] p-2"
                    >
                      <img src={p.image} alt={p.shortName} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: p.id })}
                      className="mt-3 block text-left text-[14px] font-semibold leading-snug text-[var(--ink)] hover:text-[var(--brand-deep)]"
                    >
                      {p.shortName}
                    </button>
                    <div className="mt-1 text-[16px] font-bold text-[var(--ink)] tabular-nums">
                      {formatRub(p.price)}
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(p.id, 1)}
                      className="ui-btn mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-deep)] px-3 text-[13px] font-medium text-white hover:bg-[#006811]"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" strokeWidth={1.6} />
                      В корзину
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((label) => {
                const values = items.map((p) => getValue(p, label));
                const differs = items.length > 1 && new Set(values).size > 1;
                return (
                  <tr
                    key={label}
                    className={`border-b border-[var(--line)] last:border-b-0 ${
                      differs ? 'bg-[var(--brand-soft)]/55' : ''
                    }`}
                  >
                    <td className="p-3.5 text-[13px] font-medium text-[var(--ink-secondary)]">{label}</td>
                    {values.map((val, idx) => (
                      <td
                        key={`${label}-${items[idx].id}`}
                        className="border-l border-[var(--line)] p-3.5 text-[14px] text-[var(--ink)] tabular-nums"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
