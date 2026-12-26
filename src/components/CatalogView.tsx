import { useMemo, useState } from 'react';
import { ChevronRight, LayoutGrid, List, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { pluralRu } from '../utils/format';
import { ProductCard } from './ProductCard';

export function CatalogView() {
  const { filters, setFilters, resetFilters, searchQuery, navigate, showToast } = useStore();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Project quote form state for categories supplied under turnkey project
  const [quoteName, setQuoteName] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteComment, setQuoteComment] = useState('');
  const [quoteConsent, setQuoteConsent] = useState(false);
  const [quoteSent, setQuoteSent] = useState(false);

  const activeCategory = CATEGORIES.find((c) => c.id === filters.categoryId);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    PRODUCTS.forEach((p) => {
      if (filters.categoryId === 'all' || p.categoryId === filters.categoryId) {
        set.add(p.brand);
      }
    });
    return Array.from(set).sort();
  }, [filters.categoryId]);

  const availableVoltages = ['220 В', '380 В', 'АКБ', 'Бензин', 'Пневмо'];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = filters.priceMin ? Number(filters.priceMin) : null;
    const max = filters.priceMax ? Number(filters.priceMax) : null;

    const list = PRODUCTS.filter((p) => {
      if (filters.categoryId !== 'all' && p.categoryId !== filters.categoryId) return false;
      if (filters.subcategory !== 'all' && p.subcategory !== filters.subcategory) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (filters.voltages.length > 0 && (!p.voltage || !filters.voltages.includes(p.voltage))) return false;
      if (filters.onlyInStock && p.stockStatus === 'on_order') return false;
      if (filters.onlyPromo && !p.oldPrice) return false;
      if (filters.onlyHeated && !p.heated) return false;
      if (min !== null && Number.isFinite(min) && p.price < min) return false;
      if (max !== null && Number.isFinite(max) && p.price > max) return false;
      if (q) {
        const hay = [p.name, p.shortName, p.sku, p.brand, p.subcategory, ...p.searchKeywords]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        sorted.sort((a, b) => {
          const da = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
          const db = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
          return db - da;
        });
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)) || b.reviewCount - a.reviewCount);
    }
    return sorted;
  }, [filters, searchQuery]);

  const toggleBrand = (brand: string) => {
    setFilters({
      brands: filters.brands.includes(brand)
        ? filters.brands.filter((b) => b !== brand)
        : [...filters.brands, brand],
    });
  };

  const toggleVoltage = (v: string) => {
    setFilters({
      voltages: filters.voltages.includes(v)
        ? filters.voltages.filter((item) => item !== v)
        : [...filters.voltages, v],
    });
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.voltages.length > 0 ||
    filters.onlyInStock ||
    filters.onlyPromo ||
    filters.onlyHeated ||
    Boolean(filters.priceMin) ||
    Boolean(filters.priceMax) ||
    filters.subcategory !== 'all' ||
    Boolean(searchQuery.trim());

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteName.trim() || !quotePhone.trim() || !quoteConsent) return;
    setQuoteSent(true);
    showToast('Заявка на инженерный расчёт принята (демо-режим)');
  };

  const isProjectCategory = Boolean(activeCategory && !activeCategory.hasLocalProducts);

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[var(--ink)]">
          {isProjectCategory ? 'Разделы каталога' : 'Фильтры'}
        </h2>
        {!isProjectCategory && hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            Сбросить
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        {!isProjectCategory && (
          <h3 className="mb-2 text-[13px] font-semibold text-[var(--ink-secondary)]">Раздел</h3>
        )}
        <ul className="space-y-1 text-[14px]">
          <li>
            <button
              type="button"
              onClick={() => setFilters({ categoryId: 'all', subcategory: 'all', brands: [] })}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left ${
                filters.categoryId === 'all'
                  ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]'
              }`}
            >
              Все разделы ({PRODUCTS.length})
            </button>
          </li>
          {CATEGORIES.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => setFilters({ categoryId: cat.id, subcategory: 'all', brands: [] })}
                className={`block w-full rounded-md px-2.5 py-1.5 text-left ${
                  filters.categoryId === cat.id
                    ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]'
                }`}
              >
                {cat.shortName}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {isProjectCategory ? (
        <div className="space-y-2 border-t border-[var(--line)] pt-5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          <p className="font-medium text-[var(--ink)]">Подбор под объект</p>
          <p>
            Позиции раздела поставляются по техническому заданию, без фиксированного прайс-листа.
          </p>
          <a
            href={COMPANY.phoneTollFreeHref}
            className="block pt-1 font-semibold text-[var(--ink)] tabular-nums hover:text-[var(--brand-deep)]"
          >
            {COMPANY.phoneTollFree}
          </a>
          <a href={`mailto:${COMPANY.emailSales}`} className="block text-[var(--brand-deep)] hover:underline">
            {COMPANY.emailSales}
          </a>
        </div>
      ) : (
        <>
          {/* Subcategories when category chosen */}
          {activeCategory && activeCategory.hasLocalProducts && (
            <div className="border-t border-[var(--line)] pt-5">
              <h3 className="mb-2 text-[13px] font-semibold text-[var(--ink-secondary)]">Подкатегория</h3>
              <div className="space-y-1.5 text-[13px]">
                <label className="flex cursor-pointer items-center gap-2 text-[var(--ink)]">
                  <input
                    type="radio"
                    name="subcat"
                    checked={filters.subcategory === 'all'}
                    onChange={() => setFilters({ subcategory: 'all' })}
                    className="accent-[var(--brand-deep)]"
                  />
                  Все в разделе
                </label>
                {activeCategory.subcategories.slice(0, 6).map((sub) => (
                  <label key={sub} className="flex cursor-pointer items-center gap-2 text-[var(--ink-secondary)]">
                    <input
                      type="radio"
                      name="subcat"
                      checked={filters.subcategory === sub}
                      onChange={() => setFilters({ subcategory: sub })}
                      className="accent-[var(--brand-deep)]"
                    />
                    {sub}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price */}
          <div className="border-t border-[var(--line)] pt-5">
            <h3 className="mb-2.5 text-[13px] font-semibold text-[var(--ink-secondary)]">Цена, ₽</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                placeholder="от 2 470"
                value={filters.priceMin}
                onChange={(e) => setFilters({ priceMin: e.target.value })}
                aria-label="Цена от"
                className="h-9 w-full rounded-lg border border-[var(--line-strong)] bg-white px-2.5 text-[13px] tabular-nums focus:border-[var(--brand-deep)] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="до 396 150"
                value={filters.priceMax}
                onChange={(e) => setFilters({ priceMax: e.target.value })}
                aria-label="Цена до"
                className="h-9 w-full rounded-lg border border-[var(--line-strong)] bg-white px-2.5 text-[13px] tabular-nums focus:border-[var(--brand-deep)] focus:outline-none"
              />
            </div>
          </div>

          {/* Quick toggles */}
          <div className="space-y-2.5 border-t border-[var(--line)] pt-5 text-[14px]">
            <label className="flex cursor-pointer items-center gap-2.5 text-[var(--ink)]">
              <input
                type="checkbox"
                checked={filters.onlyInStock}
                onChange={(e) => setFilters({ onlyInStock: e.target.checked })}
                className="h-4 w-4 rounded accent-[var(--brand-deep)]"
              />
              В наличии на складе
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[var(--ink)]">
              <input
                type="checkbox"
                checked={filters.onlyPromo}
                onChange={(e) => setFilters({ onlyPromo: e.target.checked })}
                className="h-4 w-4 rounded accent-[var(--brand-deep)]"
              />
              Со скидкой (акции)
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[var(--ink)]">
              <input
                type="checkbox"
                checked={filters.onlyHeated}
                onChange={(e) => setFilters({ onlyHeated: e.target.checked })}
                className="h-4 w-4 rounded accent-[var(--brand-deep)]"
              />
              С нагревом воды / пар
            </label>
          </div>

          {/* Power / voltage */}
          <div className="border-t border-[var(--line)] pt-5">
            <h3 className="mb-2.5 text-[13px] font-semibold text-[var(--ink-secondary)]">Питание и привод</h3>
            <div className="space-y-2 text-[14px]">
              {availableVoltages.map((v) => (
                <label key={v} className="flex cursor-pointer items-center gap-2.5 text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={filters.voltages.includes(v)}
                    onChange={() => toggleVoltage(v)}
                    className="h-4 w-4 rounded accent-[var(--brand-deep)]"
                  />
                  {v}
                </label>
              ))}
            </div>
          </div>

          {/* Brands */}
          {availableBrands.length > 0 && (
            <div className="border-t border-[var(--line)] pt-5">
              <h3 className="mb-2.5 text-[13px] font-semibold text-[var(--ink-secondary)]">Производитель</h3>
              <div className="space-y-2 text-[14px]">
                {availableBrands.map((b) => (
                  <label key={b} className="flex cursor-pointer items-center gap-2.5 text-[var(--ink-secondary)]">
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(b)}
                      onChange={() => toggleBrand(b)}
                      className="h-4 w-4 rounded accent-[var(--brand-deep)]"
                    />
                    {b}
                  </label>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      {/* Breadcrumbs */}
      <nav aria-label="Навигационная цепочка" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[var(--ink-muted)]">
        <button type="button" onClick={() => navigate('home')} className="hover:text-[var(--ink)]">
          Главная
        </button>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <button
          type="button"
          onClick={() => setFilters({ categoryId: 'all', subcategory: 'all', onlyPromo: false })}
          className={activeCategory ? 'hover:text-[var(--ink)]' : 'font-medium text-[var(--ink)]'}
        >
          Каталог
        </button>
        {activeCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="font-medium text-[var(--ink)]">{activeCategory.name}</span>
          </>
        )}
      </nav>

      {/* Heading */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h1
          className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
          style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)', lineHeight: 1.12 }}
        >
          {activeCategory
            ? activeCategory.name
            : filters.onlyPromo
              ? 'Акции и скидки'
              : searchQuery.trim()
                ? `Поиск: «${searchQuery.trim()}»`
                : 'Каталог оборудования'}
        </h1>
        {(!activeCategory || activeCategory.hasLocalProducts) && (
          <span className="text-[14px] text-[var(--ink-muted)] tabular-nums">
            {filteredProducts.length}{' '}
            {pluralRu(filteredProducts.length, 'товар', 'товара', 'товаров')}
          </span>
        )}
      </div>

      {/* Category description */}
      {activeCategory && (
        <p className="mt-2 max-w-3xl text-[15px] text-[var(--ink-secondary)]">
          {activeCategory.description}
        </p>
      )}

      {/* Layout: sidebar + results */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start">
        {/* Desktop filter sidebar */}
        <aside className="hidden rounded-xl border border-[var(--line)] bg-white p-5 lg:block">
          {filterPanel}
        </aside>

        {/* Results column */}
        <div className="min-w-0">
          {/* Special project-based categories (no fake catalog items invented) */}
          {activeCategory && !activeCategory.hasLocalProducts ? (
            <div className="rounded-xl border border-[var(--line)] bg-white p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <img
                    src={activeCategory.featuredImage}
                    alt={activeCategory.name}
                    className="aspect-[16/9] w-full rounded-lg object-cover"
                  />
                  <h2 className="mt-5 text-[20px] font-semibold text-[var(--ink)]">
                    Подбор и комплектация под техническое задание
                  </h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                    Оборудование раздела «{activeCategory.name}» рассчитывается индивидуально по площади, количеству постов, водоснабжению и электромощности объекта. Поставляем с проектной документацией, договором и НДС 22%.
                  </p>
                  <ul className="mt-4 divide-y divide-[var(--line)] text-[14px] text-[var(--ink-secondary)]">
                    {activeCategory.subcategories.map((s) => (
                      <li key={s} className="py-2">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[var(--bg)] p-5 sm:p-6">
                  <h3 className="text-[17px] font-semibold text-[var(--ink)]">Запросить расчёт</h3>
                  {quoteSent ? (
                    <div className="mt-4 space-y-3 text-[14px] text-[var(--ink-secondary)]">
                      <p className="font-medium text-[var(--brand-deep)]">
                        Заявка зарегистрирована в демонстрационном режиме.
                      </p>
                      <p>
                        Для реального коммерческого предложения напишите на {COMPANY.emailSales} или позвоните по номеру {COMPANY.phoneTollFree}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuoteSent(false);
                          setQuoteName('');
                          setQuotePhone('');
                          setQuoteComment('');
                          setQuoteConsent(false);
                        }}
                        className="text-[13px] font-medium text-[var(--ink)] underline"
                      >
                        Отправить ещё одну заявку
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleQuoteSubmit} className="mt-4 space-y-4">
                      <div>
                        <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                          Контактное лицо или компания
                        </label>
                        <input
                          required
                          type="text"
                          value={quoteName}
                          onChange={(e) => setQuoteName(e.target.value)}
                          placeholder="ООО или ФИО"
                          className="h-10 w-full rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[14px] focus:border-[var(--brand-deep)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                          Телефон для связи
                        </label>
                        <input
                          required
                          type="tel"
                          value={quotePhone}
                          onChange={(e) => setQuotePhone(e.target.value)}
                          placeholder="+7 900 000 00 00"
                          className="h-10 w-full rounded-lg border border-[var(--line-strong)] bg-white px-3 text-[14px] tabular-nums focus:border-[var(--brand-deep)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-medium text-[var(--ink-secondary)]">
                          Кратко о задаче
                        </label>
                        <textarea
                          rows={3}
                          value={quoteComment}
                          onChange={(e) => setQuoteComment(e.target.value)}
                          placeholder="Количество постов, город, желаемый срок поставки"
                          className="w-full rounded-lg border border-[var(--line-strong)] bg-white p-3 text-[14px] focus:border-[var(--brand-deep)] focus:outline-none"
                        />
                      </div>
                      <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[var(--ink-secondary)]">
                        <input
                          type="checkbox"
                          required
                          checked={quoteConsent}
                          onChange={(e) => setQuoteConsent(e.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--brand-deep)]"
                        />
                        <span>
                          Даю{' '}
                          <a
                            href="#consent-pdn"
                            onClick={(e) => {
                              e.preventDefault();
                              navigate('legal', { legalDoc: 'consent-pdn' });
                            }}
                            className="text-[var(--brand-deep)] underline"
                          >
                            отдельное согласие на обработку персональных данных
                          </a>
                          .
                        </span>
                      </label>
                      <button
                        type="submit"
                        disabled={!quoteConsent}
                        className="ui-btn h-11 w-full rounded-lg bg-[var(--brand-deep)] text-[14px] font-semibold text-white hover:bg-[#006811] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Отправить запрос
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Toolbar: mobile filter btn + sort + view toggle */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 sm:px-4 sm:py-3">
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="ui-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--line-strong)] px-2.5 text-[13px] font-medium text-[var(--ink)] lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
                    Фильтры
                  </button>
                  <label className="flex min-w-0 items-center gap-2 text-[13px] text-[var(--ink-muted)]">
                    <span className="hidden sm:inline">Сортировка:</span>
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters({ sortBy: e.target.value as typeof filters.sortBy })
                      }
                      aria-label="Сортировка товаров"
                      className="h-9 min-w-0 max-w-full rounded-lg border border-[var(--line-strong)] bg-white px-2.5 pr-6 text-[13px] font-medium leading-normal text-[var(--ink)] focus:border-[var(--brand-deep)] focus:outline-none"
                    >
                      <option value="popular">Популярные</option>
                      <option value="price_asc">Дешевле</option>
                      <option value="price_desc">Дороже</option>
                      <option value="rating">По рейтингу</option>
                      <option value="discount">По скидке</option>
                    </select>
                  </label>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--bg)] p-1" role="group" aria-label="Вид списка">
                  <button
                    type="button"
                    onClick={() => setFilters({ viewMode: 'grid' })}
                    aria-label="Плитка"
                    aria-pressed={filters.viewMode === 'grid'}
                    className={`inline-flex h-7 w-8 items-center justify-center rounded-md ${
                      filters.viewMode === 'grid'
                        ? 'bg-white text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ viewMode: 'list' })}
                    aria-label="Список"
                    aria-pressed={filters.viewMode === 'list'}
                    className={`inline-flex h-7 w-8 items-center justify-center rounded-md ${
                      filters.viewMode === 'list'
                        ? 'bg-white text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <List className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              {/* Active filter clear bar */}
              {hasActiveFilters && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                  {filters.brands.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => toggleBrand(b)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--line-strong)] bg-white px-2.5 py-1 text-[var(--ink)] hover:border-[var(--ink)]"
                    >
                      {b}
                      <X className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  ))}
                  {filters.voltages.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => toggleVoltage(v)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--line-strong)] bg-white px-2.5 py-1 text-[var(--ink)] hover:border-[var(--ink)]"
                    >
                      {v}
                      <X className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  ))}
                  {filters.onlyInStock && (
                    <button
                      type="button"
                      onClick={() => setFilters({ onlyInStock: false })}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--line-strong)] bg-white px-2.5 py-1 text-[var(--ink)]"
                    >
                      В наличии
                      <X className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  )}
                  {filters.onlyPromo && (
                    <button
                      type="button"
                      onClick={() => setFilters({ onlyPromo: false })}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--line-strong)] bg-white px-2.5 py-1 text-[var(--ink)]"
                    >
                      Со скидкой
                      <X className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  )}
                  {filters.onlyHeated && (
                    <button
                      type="button"
                      onClick={() => setFilters({ onlyHeated: false })}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--line-strong)] bg-white px-2.5 py-1 text-[var(--ink)]"
                    >
                      С нагревом / пар
                      <X className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-1 font-medium text-[var(--brand-deep)] hover:underline"
                  >
                    Сбросить все
                  </button>
                </div>
              )}

              {/* Results */}
              {filteredProducts.length === 0 ? (
                <div className="mt-4 rounded-xl border border-[var(--line)] bg-white p-10 text-center">
                  <p className="text-[16px] font-semibold text-[var(--ink)]">
                    По выбранным параметрам товаров не найдено
                  </p>
                  <p className="mt-1.5 text-[14px] text-[var(--ink-secondary)]">
                    Попробуйте ослабить фильтры по цене, напряжению или бренду.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ui-btn mt-5 h-10 rounded-lg bg-[var(--ink)] px-5 text-[14px] font-medium text-white"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              ) : filters.viewMode === 'grid' ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((p) => (
                    <ProductCard key={p.id} product={p} mode="grid" />
                  ))}
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {filteredProducts.map((p) => (
                    <ProductCard key={p.id} product={p} mode="list" />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="backdrop-enter absolute inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="drawer-left-enter absolute bottom-0 left-0 top-0 flex w-[min(340px,90vw)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3.5">
              <span className="text-[16px] font-semibold text-[var(--ink)]">Подбор по параметрам</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Закрыть фильтры"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
            <div className="border-t border-[var(--line)] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="ui-btn h-11 w-full rounded-lg bg-[var(--brand-deep)] text-[14px] font-semibold text-white"
              >
                Показать {filteredProducts.length} {pluralRu(filteredProducts.length, 'товар', 'товара', 'товаров')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
