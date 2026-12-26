import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  GitCompareArrows,
  Heart,
  LayoutGrid,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { CITIES, COMPANY } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatRub } from '../utils/format';
import { BrandMark } from './BrandMark';

export function Header() {
  const {
    city,
    setCity,
    navigate,
    view,
    searchQuery,
    setSearchQuery,
    cartCount,
    favoriteIds,
    compareIds,
    unreadNotificationsCount,
  } = useStore();

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState(CATEGORIES[0].id);
  const [scrolled, setScrolled] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (catalogRef.current && !catalogRef.current.contains(e.target as Node)) {
        setCatalogOpen(false);
      }
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCatalogOpen(false);
        setCityOpen(false);
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.searchKeywords.some((k) => k.toLowerCase().includes(q)),
    ).slice(0, 6);
  }, [searchQuery]);

  const activeCategory = CATEGORIES.find((c) => c.id === hoveredCatId) ?? CATEGORIES[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    navigate('catalog', { categoryId: 'all', search: searchQuery });
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-[box-shadow,border-color] duration-200 ${
        scrolled ? 'border-b border-[var(--line-strong)] shadow-[0_6px_20px_rgba(24,26,25,0.06)]' : 'border-b border-[var(--line)]'
      }`}
    >
      {/* Top utility row (desktop) */}
      <div className="hidden border-b border-[var(--line)] bg-[var(--surface-raised)] lg:block">
        <div className="mx-auto flex h-9 max-w-[1400px] items-center justify-between px-6 text-[13px] text-[var(--ink-secondary)]">
          <div className="flex items-center gap-6">
            <div ref={cityRef} className="relative">
              <button
                type="button"
                onClick={() => setCityOpen((v) => !v)}
                className="ui-btn inline-flex items-center gap-1.5 font-medium text-[var(--ink)] hover:text-[var(--brand-deep)]"
              >
                <MapPin className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.6} />
                <span>{city}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.6} />
              </button>
              {cityOpen && (
                <div className="absolute left-0 top-full z-50 mt-1.5 w-56 rounded-lg border border-[var(--line-strong)] bg-white py-1.5 shadow-[0_12px_32px_rgba(24,26,25,0.12)]">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCity(c);
                        setCityOpen(false);
                      }}
                      className={`block w-full px-3.5 py-2 text-left text-[13px] hover:bg-[var(--surface-raised)] ${
                        c === city ? 'font-semibold text-[var(--brand-deep)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <nav className="flex items-center gap-5" aria-label="Дополнительная навигация">
              <button
                type="button"
                onClick={() => navigate('catalog', { categoryId: 'all', promoOnly: true })}
                className="ui-btn hover:text-[var(--brand-deep)]"
              >
                Акции
              </button>
              <button
                type="button"
                onClick={() => navigate('service')}
                className={`ui-btn hover:text-[var(--brand-deep)] ${
                  view === 'service' ? 'font-medium text-[var(--brand-deep)]' : ''
                }`}
              >
                Сервис и ремонт
              </button>
              <button
                type="button"
                onClick={() => navigate('delivery')}
                className={`ui-btn hover:text-[var(--brand-deep)] ${
                  view === 'delivery' ? 'font-medium text-[var(--brand-deep)]' : ''
                }`}
              >
                Доставка и оплата
              </button>
              <button
                type="button"
                onClick={() => navigate('contacts')}
                className={`ui-btn hover:text-[var(--brand-deep)] ${
                  view === 'contacts' ? 'font-medium text-[var(--brand-deep)]' : ''
                }`}
              >
                Контакты и реквизиты
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-5 tabular-nums">
            <span className="text-[var(--ink-muted)]">{COMPANY.hoursMain}</span>
            <a
              href={COMPANY.phoneTollFreeHref}
              className="ui-btn inline-flex items-center gap-1.5 font-semibold text-[var(--ink)] hover:text-[var(--brand-deep)]"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--brand-deep)]" strokeWidth={1.6} />
              {COMPANY.phoneTollFree}
            </a>
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="mx-auto flex h-[68px] max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:gap-4">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Открыть меню"
          className="ui-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-raised)] lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.6} />
        </button>

        {/* Logo */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex h-10 shrink-0 items-center text-left"
          aria-label="portotecnica.su: на главную"
        >
          <span className="hidden items-center sm:inline-flex">
            <BrandMark />
          </span>
          <span className="inline-flex items-center sm:hidden">
            <BrandMark compact />
          </span>
        </button>

        {/* DNS-style Catalog mega-menu button (desktop) */}
        <div ref={catalogRef} className="relative hidden lg:block">
          <button
            type="button"
            onClick={() => setCatalogOpen((v) => !v)}
            aria-expanded={catalogOpen}
            className="ui-btn inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[var(--brand-deep)] px-4 text-[15px] font-medium text-white hover:bg-[#006811]"
          >
            <LayoutGrid className="h-4 w-4" strokeWidth={1.7} />
            <span>Каталог</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${catalogOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.7}
            />
          </button>

          {catalogOpen && (
            <div className="megamenu-enter fixed left-1/2 top-[104px] z-50 w-[min(1220px,calc(100vw-48px))] -translate-x-1/2 overflow-hidden rounded-xl border border-[var(--line-strong)] bg-white shadow-[0_20px_50px_rgba(24,26,25,0.14)]">
              <div className="grid min-h-[430px] grid-cols-[310px_1fr]">
                <ul className="border-r border-[var(--line)] bg-[var(--bg)] py-2">
                  {CATEGORIES.map((cat) => {
                    const active = cat.id === hoveredCatId;
                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredCatId(cat.id)}
                          onFocus={() => setHoveredCatId(cat.id)}
                          onClick={() => {
                            setCatalogOpen(false);
                            navigate('catalog', { categoryId: cat.id });
                          }}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px] ${
                            active
                              ? 'bg-white font-semibold text-[var(--brand-deep)]'
                              : 'text-[var(--ink)] hover:bg-white/70'
                          }`}
                        >
                          <span>{cat.name}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.5} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
                      <div>
                        <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                          {activeCategory.name}
                        </h3>
                        <p className="mt-1.5 max-w-xl text-[14px] text-[var(--ink-secondary)]">
                          {activeCategory.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogOpen(false);
                          navigate('catalog', { categoryId: activeCategory.id });
                        }}
                        className="ui-btn shrink-0 rounded-lg border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)] hover:text-[var(--brand-deep)]"
                      >
                        Открыть раздел
                      </button>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2.5">
                      {activeCategory.subcategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            setCatalogOpen(false);
                            navigate('catalog', {
                              categoryId: activeCategory.id,
                              subcategory: sub,
                              search: '',
                            });
                          }}
                          className="text-left text-[14px] text-[var(--ink-secondary)] hover:text-[var(--brand-deep)]"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-4 rounded-lg bg-[var(--bg)] p-4">
                    <img
                      src={activeCategory.featuredImage}
                      alt={activeCategory.name}
                      className="h-16 w-16 rounded-md bg-white object-contain p-1.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-[var(--ink-muted)]">{activeCategory.productCountLabel}</p>
                      <p className="text-[14px] font-medium text-[var(--ink)]">
                        Отгрузка со склада в Реутове, полный пакет документов с НДС 22%
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCatalogOpen(false);
                        navigate('catalog', { categoryId: 'all' });
                      }}
                      className="ui-btn shrink-0 text-[13px] font-medium text-[var(--brand-deep)] hover:underline"
                    >
                      Весь каталог
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search bar (desktop inline) */}
        <div ref={searchRef} className="relative hidden flex-1 lg:block">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--ink-muted)]"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по каталогу, артикулу или бренду"
              aria-label="Поиск по каталогу"
              className="h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--bg)] pl-10 pr-24 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brand-deep)] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="ui-btn absolute right-1.5 h-8 rounded-md bg-[var(--ink)] px-3 text-[13px] font-medium text-white hover:bg-[#2c302e]"
            >
              Найти
            </button>
          </form>

          {searchFocused && searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[var(--line-strong)] bg-white shadow-[0_16px_40px_rgba(24,26,25,0.12)]">
              {searchMatches.length === 0 ? (
                <div className="p-5 text-[14px] text-[var(--ink-secondary)]">
                  По запросу «{searchQuery}» ничего не найдено. Попробуйте артикул, например `IDAF 40416`, или бренд `Soteco`.
                </div>
              ) : (
                <ul>
                  {searchMatches.map((p) => (
                    <li key={p.id} className="border-b border-[var(--line)] last:border-b-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          navigate('product', { productId: p.id });
                        }}
                        className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-[var(--bg)]"
                      >
                        <img
                          src={p.image}
                          alt={p.shortName}
                          className="h-11 w-11 shrink-0 rounded-md border border-[var(--line)] bg-white object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-medium text-[var(--ink)]">{p.name}</div>
                          <div className="text-[13px] text-[var(--ink-muted)] tabular-nums">
                            {p.brand} | Арт. {p.sku}
                          </div>
                        </div>
                        <div className="shrink-0 text-[14px] font-semibold text-[var(--ink)] tabular-nums">
                          {formatRub(p.price)}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-[13px]">
                <span className="text-[var(--ink-muted)]">Результаты подбираются по названию, бренду и артикулу</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    navigate('catalog', { categoryId: 'all', search: searchQuery });
                  }}
                  className="font-medium text-[var(--brand-deep)] hover:underline"
                >
                  Показать все в каталоге
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Utility icon actions */}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <HeaderAction
            icon={<GitCompareArrows className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            label="Сравнение"
            count={compareIds.length}
            active={view === 'compare'}
            onClick={() => navigate('compare')}
            hiddenMobile
          />
          <HeaderAction
            icon={<Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            label="Избранное"
            count={favoriteIds.length}
            active={view === 'favorites'}
            onClick={() => navigate('favorites')}
            hiddenMobile
          />
          <HeaderAction
            icon={<ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            label="Корзина"
            count={cartCount}
            active={view === 'cart' || view === 'checkout'}
            onClick={() => navigate('cart')}
          />
          <HeaderAction
            icon={<User className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            label="Кабинет"
            count={unreadNotificationsCount}
            active={view === 'account'}
            onClick={() => navigate('account', { accountTab: 'overview' })}
          />
        </div>
      </div>

      {/* Mobile & portrait tablet compact search bar */}
      <div className="border-t border-[var(--line)] px-4 py-2.5 sm:px-6 lg:hidden">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ink-muted)]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск или артикул"
            aria-label="Поиск по каталогу"
            className="h-10 w-full rounded-lg border border-[var(--line-strong)] bg-[var(--bg)] pl-9 pr-16 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brand-deep)] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="ui-btn absolute right-1 h-8 rounded-md bg-[var(--ink)] px-2.5 text-[13px] font-medium text-white"
          >
            Найти
          </button>
        </form>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="backdrop-enter absolute inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="drawer-left-enter absolute bottom-0 left-0 top-0 flex w-[min(340px,88vw)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3.5">
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Закрыть меню"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="mb-4 flex items-center justify-between rounded-lg bg-[var(--bg)] px-3 py-2.5 text-[13px]">
                <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                  <MapPin className="h-4 w-4 text-[var(--brand-deep)]" strokeWidth={1.6} />
                  {city}
                </span>
                <span className="text-[var(--ink-muted)]">{COMPANY.hoursMain}</span>
              </div>
              <p className="mb-2 text-[13px] font-semibold text-[var(--ink-muted)]">Каталог оборудования</p>
              <ul className="divide-y divide-[var(--line)]">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate('catalog', { categoryId: c.id });
                      }}
                      className="flex w-full items-center justify-between py-2.5 text-left text-[15px] text-[var(--ink)]"
                    >
                      <span>{c.name}</span>
                      <ChevronRight className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-4 text-[14px]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('compare');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--ink-secondary)]"
                >
                  Сравнение ({compareIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('favorites');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--ink-secondary)]"
                >
                  Избранное ({favoriteIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('service');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--ink-secondary)]"
                >
                  Сервис и ремонт
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('delivery');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--ink-secondary)]"
                >
                  Доставка и оплата
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('contacts');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--ink-secondary)]"
                >
                  Контакты и реквизиты
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('prototypes');
                  }}
                  className="block w-full py-1.5 text-left text-[var(--brand-deep)]"
                >
                  Прототипы устройств
                </button>
              </div>
              <div className="mt-6 border-t border-[var(--line)] pt-4">
                <a
                  href={COMPANY.phoneTollFreeHref}
                  className="block text-[16px] font-semibold text-[var(--ink)] tabular-nums"
                >
                  {COMPANY.phoneTollFree}
                </a>
                <a href={`mailto:${COMPANY.emailSales}`} className="mt-1 block text-[13px] text-[var(--ink-secondary)]">
                  {COMPANY.emailSales}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

interface HeaderActionProps {
  icon: React.ReactNode;
  label: string;
  count?: number;
  active?: boolean;
  onClick: () => void;
  hiddenMobile?: boolean;
}

function HeaderAction({ icon, label, count = 0, active = false, onClick, hiddenMobile = false }: HeaderActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`ui-btn relative h-11 flex-col items-center justify-center rounded-lg px-2.5 text-[13px] leading-tight sm:px-3 ${
        hiddenMobile ? 'hidden sm:inline-flex' : 'inline-flex'
      } ${
        active
          ? 'bg-[var(--brand-soft)] font-medium text-[var(--brand-deep)]'
          : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]'
      }`}
    >
      <span className="relative inline-flex items-center">
        {icon}
        {count > 0 && (
          <span className="absolute -right-3 -top-2 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-[4px] bg-[var(--brand-deep)] px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-white tabular-nums">
            {count}
          </span>
        )}
      </span>
      <span className="mt-0.5 hidden text-[13px] xl:inline">{label}</span>
    </button>
  );
}
