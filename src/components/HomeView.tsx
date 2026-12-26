import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, FileText, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { CATEGORIES, HOME_PRIMARY_CATEGORIES } from '../data/categories';
import { BRANDS_LIST, COMPANY } from '../data/company';
import { FEATURED_PROMO_IDS, POPULAR_IDS, PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';
import { formatRub } from '../utils/format';
import { ProductCard } from './ProductCard';
import { UkoElevationDiagram } from './UkoElevationDiagram';

type HomeTab = 'popular' | 'promo' | 'cold' | 'hot' | 'vacuums' | 'scrubbers';

const HOME_TABS: { id: HomeTab; label: string }[] = [
  { id: 'popular', label: 'Популярные модели' },
  { id: 'promo', label: 'Акции и скидки' },
  { id: 'cold', label: 'Мойки без нагрева' },
  { id: 'hot', label: 'С нагревом воды' },
  { id: 'vacuums', label: 'Пылесосы' },
  { id: 'scrubbers', label: 'Поломоечные' },
];

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  kind: 'photo' | 'spotlight' | 'service';
  image?: string;
  imageAlt?: string;
  onAction: () => void;
}

export function HomeView() {
  const { navigate, setFilters } = useStore();
  const [activeTab, setActiveTab] = useState<HomeTab>('popular');
  const [showAllCats, setShowAllCats] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const catsReveal = useReveal();
  const showcaseReveal = useReveal();
  const serviceReveal = useReveal();
  const guaranteesReveal = useReveal();

  const spotlightProducts = useMemo(
    () => [3754, 1419, 1083].map((id) => PRODUCTS.find((p) => p.id === id)!).filter(Boolean),
    [],
  );

  const slides: HeroSlide[] = useMemo(
    () => [
      {
        id: 'washers',
        title: 'Профессиональное моечное и уборочное оборудование',
        subtitle: 'Официальные поставки IPC Portotecnica, Soteco, Comet, TOR и Velargos со склада в Реутове.',
        cta: 'Открыть каталог',
        kind: 'photo',
        image: `${import.meta.env.BASE_URL}images/hero-ipc.jpg`,
        imageAlt: 'Профессиональный аппарат высокого давления IPC Portotecnica',
        onAction: () => navigate('catalog', { categoryId: 'all' }),
      },
      {
        id: 'scrubbers',
        title: 'Поломоечные машины и пылеводососы в наличии',
        subtitle: 'Отгрузка со склада на следующий рабочий день с полным комплектом документов и НДС 22%.',
        cta: 'Смотреть технику',
        kind: 'spotlight',
        onAction: () => navigate('catalog', { categoryId: 'scrubbers' }),
      },
      {
        id: 'service',
        title: 'Собственный сервис, запчасти и очистные УКО',
        subtitle: 'Диагностика до 2 рабочих дней, оригинальные помпы, рукава ВД и проектирование автомоек под ключ.',
        cta: 'О сервисном центре',
        kind: 'service',
        image: `${import.meta.env.BASE_URL}images/service-bay.jpg`,
        imageAlt: 'Сервисный центр и склад запчастей ООО «Порто Техника» в Реутове',
        onAction: () => navigate('service'),
      },
    ],
    [navigate],
  );

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const goSlide = (idx: number) => {
    setSlideIdx((idx + slides.length) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 48) {
      goSlide(dx < 0 ? slideIdx + 1 : slideIdx - 1);
    }
  };

  const visibleCategories = showAllCats ? CATEGORIES : HOME_PRIMARY_CATEGORIES;

  const tabProducts = useMemo(() => {
    switch (activeTab) {
      case 'promo':
        return PRODUCTS.filter((p) => FEATURED_PROMO_IDS.includes(p.id));
      case 'cold':
        return PRODUCTS.filter((p) => p.categoryId === 'avd' && p.heated === false).slice(0, 8);
      case 'hot':
        return PRODUCTS.filter((p) => p.categoryId === 'avd' && p.heated === true);
      case 'vacuums':
        return PRODUCTS.filter((p) => p.categoryId === 'vacuums');
      case 'scrubbers':
        return PRODUCTS.filter((p) => p.categoryId === 'scrubbers');
      default:
        return PRODUCTS.filter((p) => POPULAR_IDS.includes(p.id)).slice(0, 8);
    }
  }, [activeTab]);

  return (
    <div>
      {/* Bounded architectural Hero Slider (never zooms awkwardly at 1920x1080) */}
      <section className="mx-auto max-w-[1400px] sm:px-6 sm:pt-5">
        <div
          className="relative overflow-hidden bg-[var(--dark-surface)] sm:rounded-2xl sm:border sm:border-black/10 sm:shadow-[0_14px_38px_rgba(24,26,25,0.10)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-roledescription="carousel"
          aria-label="Основные направления каталога"
        >
          <div className="relative h-[430px] sm:h-[420px] lg:h-[440px]">
            {slides.map((slide, idx) => {
              const active = idx === slideIdx;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!active}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    active ? 'z-10 opacity-100 pointer-events-auto' : 'z-0 opacity-0 pointer-events-none'
                  }`}
                >
                  {/* Visual layer per slide, cleanly bounded inside max-w-1400 so 1920x1080 keeps exact proportions */}
                  {slide.kind === 'photo' && (
                    <>
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className={`absolute inset-y-0 right-0 h-full w-full object-cover object-[72%_center] sm:w-[82%] sm:object-right ${
                          active ? 'hero-image-active' : ''
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#181a19] via-[#181a19]/88 to-[#181a19]/20 sm:via-[#181a19]/75" />
                    </>
                  )}

                  {slide.kind === 'service' && (
                    <>
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className={`absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[70%] ${
                          active ? 'hero-image-active' : ''
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#181a19] via-[#181a19]/90 to-[#181a19]/30 sm:via-[#181a19]/82" />
                    </>
                  )}

                  {slide.kind === 'spotlight' && (
                    <div className="absolute inset-0 bg-[var(--dark-surface)]">
                      <div className="pointer-events-none hidden h-full items-center justify-end gap-4 pb-10 pr-8 md:flex lg:pr-12">
                        {spotlightProducts.map((sp, spIdx) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => navigate('product', { productId: sp.id })}
                            tabIndex={active ? 0 : -1}
                            className={`pointer-events-auto group flex h-[240px] w-[178px] flex-col rounded-xl bg-white p-3 text-left shadow-xl transition-transform duration-300 hover:-translate-y-1 lg:h-[258px] lg:w-[196px] ${
                              spIdx === 2 ? 'hidden xl:flex' : ''
                            }`}
                          >
                            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-[#fbfcfb] p-2">
                              <img
                                src={sp.image}
                                alt={sp.shortName}
                                className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <span className="mt-2.5 line-clamp-1 shrink-0 text-[13px] font-medium text-[var(--ink)]">
                              {sp.shortName}
                            </span>
                            <span className="shrink-0 text-[14px] font-bold text-[var(--brand-deep)] tabular-nums">
                              {formatRub(sp.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Copy layer */}
                  <div className="relative z-10 flex h-full items-center px-5 pb-12 pt-8 sm:px-10 lg:px-12">
                    <div className={`max-w-[540px] ${active ? 'card-arrive' : ''}`}>
                      {idx === 0 ? (
                        <h1
                          className="font-semibold tracking-[-0.03em] text-white"
                          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3.1rem)', lineHeight: 1.07 }}
                        >
                          {slide.title}
                        </h1>
                      ) : (
                        <h2
                          className="font-semibold tracking-[-0.03em] text-white"
                          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3.1rem)', lineHeight: 1.07 }}
                        >
                          {slide.title}
                        </h2>
                      )}
                      <p className="mt-3.5 max-w-md text-[15px] leading-relaxed text-[#d4dad6] sm:text-[16px]">
                        {slide.subtitle}
                      </p>
                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={slide.onAction}
                          tabIndex={active ? 0 : -1}
                          className="ui-btn inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--brand)] px-6 text-[15px] font-semibold text-[#111912] hover:bg-[#19cf33] sm:h-12"
                        >
                          {slide.cta}
                          <ArrowRight className="h-4 w-4" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Slide controls + clean progress rail along bottom */}
          <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between gap-4 sm:left-10 sm:right-10 lg:left-12 lg:right-12">
            <div className="flex flex-1 max-w-[260px] items-center gap-2" role="tablist" aria-label="Слайды">
              {slides.map((s, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Слайд ${idx + 1}: ${s.title}`}
                    onClick={() => goSlide(idx)}
                    className="group flex h-6 flex-1 items-center"
                  >
                    <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      {active && (
                        <span
                          key={`${slideIdx}-${paused ? 'p' : 'r'}`}
                          className={`block h-full w-full bg-[var(--brand)] ${
                            paused ? '' : 'hero-progress-fill'
                          }`}
                        />
                      )}
                      {idx < slideIdx && <span className="block h-full w-full bg-white/60" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Предыдущий слайд"
                onClick={() => goSlide(slideIdx - 1)}
                className="ui-btn inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/35 text-white backdrop-blur-sm hover:bg-white/15"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                aria-label="Следующий слайд"
                onClick={() => goSlide(slideIdx + 1)}
                className="ui-btn inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/35 text-white backdrop-blur-sm hover:bg-white/15"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* DNS-style clean category grid */}
      <section
        ref={catsReveal.ref}
        className={`mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:pt-12 reveal-init ${
          catsReveal.visible ? 'reveal-visible' : ''
        }`}
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            className="font-semibold tracking-[-0.02em] text-[var(--ink)]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            Разделы каталога
          </h2>
          <button
            type="button"
            onClick={() => setShowAllCats((v) => !v)}
            className="ui-btn text-[14px] font-medium text-[var(--brand-deep)] hover:underline"
          >
            {showAllCats ? 'Свернуть' : `Все ${CATEGORIES.length} разделов`}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('catalog', { categoryId: cat.id })}
              className="ui-card group flex flex-col-reverse justify-between gap-3 rounded-xl border border-[var(--line)] bg-white p-3.5 text-left lg:flex-row lg:items-start lg:p-5"
            >
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold leading-snug text-[var(--ink)] group-hover:text-[var(--brand-deep)] sm:text-[15px]">
                  {cat.name}
                </h3>
                <p className="mt-1 text-[12px] text-[var(--ink-muted)] tabular-nums sm:text-[13px]">
                  {cat.productCountLabel}
                </p>
              </div>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#fbfcfb] p-1.5 sm:h-20 sm:w-20">
                <img
                  src={cat.featuredImage}
                  alt={cat.name}
                  loading="lazy"
                  className="ui-card-img max-h-full max-w-full object-contain mix-blend-multiply"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Catalog product showcase with connected underline tabs */}
      <section
        ref={showcaseReveal.ref}
        className={`mx-auto max-w-[1400px] px-4 pt-14 sm:px-6 lg:pt-16 reveal-init ${
          showcaseReveal.visible ? 'reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2
            className="font-semibold tracking-[-0.02em] text-[var(--ink)]"
            style={{ fontSize: 'var(--text-section)' }}
          >
            Подборка техники и расходников
          </h2>
          <button
            type="button"
            onClick={() => navigate('legal', { legalDoc: 'recommendations' })}
            className="self-start text-[13px] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline sm:self-auto"
          >
            Как формируются подборки
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Фильтр подборки"
          className="mt-5 flex overflow-x-auto border-b border-[var(--line-strong)] no-scrollbar"
        >
          {HOME_TABS.map((t) => {
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`ui-btn relative shrink-0 px-4 py-3 text-[14px] ${
                  active ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
                <span
                  className={`absolute bottom-[-1px] left-0 right-0 h-[2px] transition-transform duration-200 origin-center ${
                    active ? 'scale-x-100 bg-[var(--brand-deep)]' : 'scale-x-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div
          key={activeTab}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {tabProducts.map((product, i) => (
            <div
              key={product.id}
              className="card-arrive h-full"
              style={{ animationDelay: `${Math.min(i, 5) * 45}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('catalog', { categoryId: 'all' })}
            className="ui-btn h-11 rounded-lg border border-[var(--line-strong)] bg-white px-6 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)] hover:text-[var(--brand-deep)]"
          >
            Смотреть все {PRODUCTS.length} позиций в каталоге
          </button>
        </div>
      </section>

      {/* B2B showroom, warehouse & service bay */}
      <section
        ref={serviceReveal.ref}
        className={`mt-16 border-y border-[var(--line)] bg-white reveal-init ${
          serviceReveal.visible ? 'reveal-visible' : ''
        }`}
      >
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:py-20">
          <div className="overflow-hidden rounded-xl">
            <img
              src={`${import.meta.env.BASE_URL}images/service-bay.jpg`}
              alt="Склад и сервисный центр ООО «Порто Техника» в Реутове"
              loading="lazy"
              className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>
          <div>
            <h2
              className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
              style={{ fontSize: 'var(--text-section)', lineHeight: 1.15 }}
            >
              Склад запчастей и собственный сервис в Реутове
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Работаем с организациями, ИП и частными клиентами с 2003 года. Проводим диагностику и дефектовку до двух рабочих дней, поставляем оригинальные помпы, рукава ВД и ремкомплекты.
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--line)] pt-6 tabular-nums">
              <div>
                <dt className="text-[13px] text-[var(--ink-muted)]">Работаем на рынке</dt>
                <dd className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)]">с 2003 г.</dd>
              </div>
              <div>
                <dt className="text-[13px] text-[var(--ink-muted)]">Диагностика в сервисе</dt>
                <dd className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)]">до 2 дней</dd>
              </div>
              <div>
                <dt className="text-[13px] text-[var(--ink-muted)]">Бесплатно по Москве</dt>
                <dd className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)]">от 10 000 ₽</dd>
              </div>
              <div>
                <dt className="text-[13px] text-[var(--ink-muted)]">Документы для юрлиц</dt>
                <dd className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)]">НДС 22%</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-6 text-[14px]">
              <button
                type="button"
                onClick={() => navigate('service')}
                className="font-medium text-[var(--brand-deep)] underline decoration-[var(--brand-deep)]/40 underline-offset-4 hover:decoration-[var(--brand-deep)]"
              >
                Условия сервиса и ремонта
              </button>
              <button
                type="button"
                onClick={() => navigate('contacts')}
                className="font-medium text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
              >
                Реквизиты {COMPANY.legalShortName}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural annual-report elevation diagram */}
      <UkoElevationDiagram />

      {/* Operational & guarantee strip — clean copy without law code clutter */}
      <section
        ref={guaranteesReveal.ref}
        className={`mx-auto max-w-[1400px] border-t border-[var(--line)] px-4 py-12 sm:px-6 reveal-init ${
          guaranteesReveal.visible ? 'reveal-visible' : ''
        }`}
      >
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <GuaranteeItem
            icon={<Truck className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />}
            title="Доставка по всей России"
            text="По Москве от 10 000 ₽ бесплатно, отправка в регионы через Деловые Линии, ПЭК и СДЭК."
          />
          <GuaranteeItem
            icon={<FileText className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />}
            title="Счёт, УПД и электронные чеки"
            text="Все расчёты и закрывающие документы оформляются официально согласно законодательству РФ."
          />
          <GuaranteeItem
            icon={<ShieldCheck className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />}
            title="Гарантия и возврат"
            text="12 месяцев на технику, обмен и возврат товара осуществляются в соответствии с законом."
          />
          <GuaranteeItem
            icon={<Wrench className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />}
            title="Личный парк в кабинете"
            text="Храните серийные номера, отслеживайте моточасы, даты ТО и скачивайте документы."
          />
        </div>
      </section>

      {/* Brands rail */}
      <section className="mx-auto max-w-[1400px] border-t border-[var(--line)] px-4 pt-10 sm:px-6">
        <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
          Производители в каталоге
        </h2>
        <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3 text-[15px] font-medium text-[var(--ink-secondary)]">
          {BRANDS_LIST.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => {
                setFilters({ categoryId: 'all', brands: [brand], subcategory: 'all', onlyPromo: false });
                navigate('catalog');
              }}
              className="ui-btn hover:text-[var(--brand-deep)]"
            >
              {brand}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function GuaranteeItem({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {icon}
      <h3 className="text-[15px] font-semibold text-[var(--ink)]">{title}</h3>
      <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">{text}</p>
    </div>
  );
}
