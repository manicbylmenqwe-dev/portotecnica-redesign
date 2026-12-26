import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';

interface Zone {
  id: string;
  label: string;
  title: string;
  summary: string;
  metric: string;
  manifoldX: number;
}

const ZONES: Zone[] = [
  {
    id: 'bay',
    label: 'Моечный пост',
    title: 'Рабочий пост с консолью и пеногенератором',
    summary:
      'Подача воды от стационарного моноблока АВД и пены через поворотную консоль. Слив загрязнённой воды собирается в лоток с уклоном пола 2%.',
    metric: 'Расход 600 до 1000 л/ч на пост',
    manifoldX: 175,
  },
  {
    id: 'sump',
    label: 'Отстойник',
    title: 'Подземный пескоуловитель и нефтеловушка',
    summary:
      'Бетонная камера с перегородками задерживает песок, взвеси и крупные включения перед перекачкой на модуль тонкой очистки УКО.',
    metric: 'Осаждение до 80% взвесей',
    manifoldX: 390,
  },
  {
    id: 'uko',
    label: 'Станция УКО',
    title: 'Очистные сооружения ООО «Порто Техника»',
    summary:
      'Напорные фильтры, гидроциклон и коагуляция доводят оборотную воду до повторного использования на стадии предварительной мойки.',
    metric: 'До 85% замкнутого водооборота',
    manifoldX: 605,
  },
  {
    id: 'pump',
    label: 'Насосный блок',
    title: 'Стационарная группа АВД и буферный бак',
    summary:
      'Моноблоки IPC Portotecnica, Annovi Reverberi или TOR вынесены в сухую техкомнату, чтобы защитить электродвигатели от влаги и автохимии.',
    metric: 'Давление 160 до 200 бар, 380 В',
    manifoldX: 805,
  },
];

export function UkoElevationDiagram() {
  const [activeId, setActiveId] = useState<string>('uko');
  const { navigate } = useStore();
  const reveal = useReveal();
  const activeZone = ZONES.find((z) => z.id === activeId) ?? ZONES[2];

  return (
    <section
      ref={reveal.ref}
      className={`mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:py-20 reveal-init ${
        reveal.visible ? 'reveal-visible' : ''
      }`}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2
            className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
            style={{ fontSize: 'var(--text-section)', lineHeight: 1.15 }}
          >
            Схема замкнутого цикла водооборота для автомойки
          </h2>
          <p className="mt-2.5 text-[15px] text-[var(--ink-secondary)]">
            Проектируем и производим очистные установки УКО на базе собственного цеха в Реутове, увязывая их со стационарными мойками и отстойниками постов.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('catalog', { categoryId: 'recycling' })}
          className="ui-btn shrink-0 self-start text-[14px] font-medium text-[var(--brand-deep)] underline decoration-[var(--brand-deep)]/40 underline-offset-4 hover:decoration-[var(--brand-deep)] lg:self-auto"
        >
          Запросить расчёт под объект
        </button>
      </div>

      {/* Connected hairline underline zone selector */}
      <div
        role="tablist"
        aria-label="Узлы схемы автомойки"
        className="mt-8 flex overflow-x-auto border-b border-[var(--line-strong)] no-scrollbar"
      >
        {ZONES.map((z) => {
          const active = z.id === activeId;
          return (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(z.id)}
              className={`ui-btn relative shrink-0 px-4 py-3 text-[14px] sm:px-5 ${
                active
                  ? 'font-semibold text-[var(--ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {z.label}
              <span
                className={`absolute bottom-[-1px] left-0 right-0 h-[2px] transition-opacity duration-200 ${
                  active ? 'bg-[var(--brand-deep)] opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Open-canvas annual-report architectural elevation */}
      <div className="mt-6 overflow-x-auto thin-scroll">
        <svg
          viewBox="0 0 960 320"
          className="block w-full min-w-[700px] select-none"
          role="img"
          aria-label="Архитектурный разрез моечного поста, отстойника, установки УКО и насосного блока"
        >
          {/* Sky/ground datum */}
          <line x1="24" y1="216" x2="936" y2="216" stroke="#181A19" strokeWidth="1.2" strokeOpacity="0.45" />
          {/* Sub-slab structural concrete edge */}
          <rect x="24" y="216" width="912" height="10" fill="#E1E6E3" />

          {/* Zone 1: Wash bay portal */}
          <g
            onClick={() => setActiveId('bay')}
            className="cursor-pointer"
            opacity={activeId === 'bay' ? 1 : 0.62}
          >
            {/* Portal left & right columns with right shadow face */}
            <rect x="64" y="66" width="12" height="150" fill="#D5DDD9" stroke="#181A19" strokeWidth="1" />
            <rect x="72" y="66" width="4" height="150" fill="#BCC6C0" />
            <rect x="274" y="66" width="12" height="150" fill="#D5DDD9" stroke="#181A19" strokeWidth="1" />
            <rect x="282" y="66" width="4" height="150" fill="#BCC6C0" />
            {/* Roof beam */}
            <rect x="52" y="54" width="246" height="14" fill="#E9ECEA" stroke="#181A19" strokeWidth="1" />
            <rect x="52" y="64" width="246" height="4" fill="#C9D1CD" />
            {/* Overhead swing boom (clear of vehicle) */}
            <line x1="175" y1="68" x2="175" y2="86" stroke="#181A19" strokeWidth="1.2" />
            <line x1="138" y1="86" x2="212" y2="86" stroke="#181A19" strokeWidth="1.5" />
            <line x1="138" y1="86" x2="138" y2="112" stroke={activeId === 'bay' ? '#007A14' : '#606663'} strokeWidth="1.2" />
            {/* Minimal car silhouette with clear air gap under boom */}
            <path
              d="M112 198 L112 178 Q114 166 132 164 L148 144 Q154 139 170 139 L210 139 Q226 139 234 150 L246 164 Q256 168 256 180 L256 198 Z"
              fill="#FFFFFF"
              stroke="#181A19"
              strokeWidth="1.1"
            />
            <circle cx="142" cy="198" r="12" fill="#C9D1CD" stroke="#181A19" strokeWidth="1" />
            <circle cx="226" cy="198" r="12" fill="#C9D1CD" stroke="#181A19" strokeWidth="1" />
            {/* Floor drain grate */}
            <rect x="148" y="213" width="54" height="5" fill="#7D8781" />
            {/* Leader line */}
            <circle cx="175" cy="54" r="2.2" fill={activeId === 'bay' ? '#007A14' : '#181A19'} />
            <line x1="175" y1="54" x2="175" y2="30" stroke="#181A19" strokeWidth="0.8" strokeOpacity="0.6" />
            <text x="175" y="22" textAnchor="middle" fill="#181A19" fontSize="12" fontWeight="500">
              Моечный пост
            </text>
          </g>

          {/* Zone 2: Subterranean settling sump (concrete wall thickness) */}
          <g
            onClick={() => setActiveId('sump')}
            className="cursor-pointer"
            opacity={activeId === 'sump' ? 1 : 0.62}
          >
            {/* Outer concrete shell */}
            <rect x="316" y="226" width="148" height="62" fill="#D5DDD9" stroke="#181A19" strokeWidth="1" />
            {/* Open inner chamber */}
            <rect x="326" y="232" width="128" height="46" fill="#FFFFFF" stroke="#181A19" strokeWidth="0.8" />
            {/* Water level */}
            <rect x="327" y="248" width="126" height="29" fill="#E6ECE9" />
            {/* Settling baffles */}
            <line x1="368" y1="232" x2="368" y2="264" stroke="#181A19" strokeWidth="1" />
            <line x1="412" y1="244" x2="412" y2="278" stroke="#181A19" strokeWidth="1" />
            {/* Floor hatch */}
            <rect x="352" y="213" width="76" height="4" fill="#9AA49E" stroke="#181A19" strokeWidth="0.8" />
            {/* Leader line above ground */}
            <circle cx="390" cy="213" r="2.2" fill={activeId === 'sump' ? '#007A14' : '#181A19'} />
            <line x1="390" y1="213" x2="390" y2="176" stroke="#181A19" strokeWidth="0.8" strokeOpacity="0.6" />
            <text x="390" y="168" textAnchor="middle" fill="#181A19" fontSize="12" fontWeight="500">
              Пескоуловитель
            </text>
          </g>

          {/* Zone 3: UKO filtration columns */}
          <g
            onClick={() => setActiveId('uko')}
            className="cursor-pointer"
            opacity={activeId === 'uko' ? 1 : 0.62}
          >
            {/* Base skid */}
            <rect x="526" y="206" width="158" height="10" fill="#BFC9C3" stroke="#181A19" strokeWidth="1" />
            {/* Column 1: Hydrocyclone / settling drum */}
            <rect x="542" y="106" width="44" height="100" rx="5" fill="#EFF2F0" stroke="#181A19" strokeWidth="1" />
            <rect x="572" y="106" width="14" height="100" fill="#D4DCD7" />
            <rect x="542" y="106" width="44" height="100" rx="5" fill="none" stroke="#181A19" strokeWidth="1" />
            <line x1="542" y1="128" x2="586" y2="128" stroke="#181A19" strokeWidth="0.7" strokeOpacity="0.45" />
            <line x1="542" y1="184" x2="586" y2="184" stroke="#181A19" strokeWidth="0.7" strokeOpacity="0.45" />
            {/* Column 2: Fine filter */}
            <rect x="606" y="88" width="38" height="118" rx="4" fill="#EFF2F0" stroke="#181A19" strokeWidth="1" />
            <rect x="632" y="88" width="12" height="118" fill="#D4DCD7" />
            <rect x="606" y="88" width="38" height="118" rx="4" fill="none" stroke="#181A19" strokeWidth="1" />
            {/* Active thermal/level marker strictly on active unit */}
            {activeId === 'uko' && (
              <rect x="614" y="116" width="4" height="62" rx="1" fill="#007A14" />
            )}
            {/* Control cabinet */}
            <rect x="656" y="124" width="22" height="82" fill="#E9ECEA" stroke="#181A19" strokeWidth="1" />
            <rect x="662" y="138" width="10" height="8" fill={activeId === 'uko' ? '#007A14' : '#9AA49E'} />
            {/* Overhead jumper pipe (clear above columns) */}
            <path d="M564 106 L564 76 L625 76 L625 88" fill="none" stroke="#181A19" strokeWidth="1.2" />
            {/* Leader line */}
            <circle cx="625" cy="76" r="2.2" fill={activeId === 'uko' ? '#007A14' : '#181A19'} />
            <line x1="625" y1="76" x2="625" y2="30" stroke="#181A19" strokeWidth="0.8" strokeOpacity="0.6" />
            <text x="625" y="22" textAnchor="middle" fill="#181A19" fontSize="12" fontWeight="500">
              Станция очистки УКО
            </text>
          </g>

          {/* Zone 4: Pump room & buffer tank */}
          <g
            onClick={() => setActiveId('pump')}
            className="cursor-pointer"
            opacity={activeId === 'pump' ? 1 : 0.62}
          >
            {/* Room envelope */}
            <rect x="726" y="84" width="166" height="132" fill="#F2F4F3" stroke="#181A19" strokeWidth="1" />
            <rect x="880" y="84" width="12" height="132" fill="#DCE2DF" />
            {/* Buffer water tank */}
            <rect x="744" y="114" width="52" height="102" rx="3" fill="#FFFFFF" stroke="#181A19" strokeWidth="1" />
            <rect x="745" y="150" width="50" height="65" fill="#E3EAE6" />
            {/* Stationary pump rack */}
            <rect x="814" y="148" width="56" height="68" fill="#D5DDD9" stroke="#181A19" strokeWidth="1" />
            <rect x="822" y="158" width="22" height="18" fill="#FFFFFF" stroke="#181A19" strokeWidth="0.9" />
            <rect x="848" y="160" width="14" height="14" fill={activeId === 'pump' ? '#007A14' : '#7D8781'} />
            <rect x="822" y="184" width="40" height="18" fill="#FFFFFF" stroke="#181A19" strokeWidth="0.9" />
            {/* Leader line */}
            <circle cx="809" cy="84" r="2.2" fill={activeId === 'pump' ? '#007A14' : '#181A19'} />
            <line x1="809" y1="84" x2="809" y2="30" stroke="#181A19" strokeWidth="0.8" strokeOpacity="0.6" />
            <text x="809" y="22" textAnchor="middle" fill="#181A19" fontSize="12" fontWeight="500">
              Техкомната АВД
            </text>
          </g>

          {/* Dedicated horizontal manifold datum below floor slab, never crossing equipment */}
          <line x1="175" y1="302" x2="805" y2="302" stroke="#181A19" strokeWidth="1.2" strokeOpacity="0.22" />
          <line
            x1="175"
            y1="302"
            x2={activeZone.manifoldX}
            y2="302"
            stroke="#007A14"
            strokeWidth="2.2"
            style={{ transition: 'x2 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
          {/* Vertical risers from manifold to each unit's centerline */}
          <line x1="175" y1="302" x2="175" y2="226" stroke={activeId === 'bay' ? '#007A14' : '#9AA49E'} strokeWidth="1.2" />
          <line x1="390" y1="302" x2="390" y2="288" stroke={activeId === 'sump' ? '#007A14' : '#9AA49E'} strokeWidth="1.2" />
          <line x1="605" y1="302" x2="605" y2="216" stroke={activeId === 'uko' ? '#007A14' : '#9AA49E'} strokeWidth="1.2" />
          <line x1="805" y1="302" x2="805" y2="216" stroke={activeId === 'pump' ? '#007A14' : '#9AA49E'} strokeWidth="1.2" />
          {ZONES.map((z) => (
            <circle
              key={z.id}
              cx={z.manifoldX}
              cy={302}
              r={activeId === z.id ? 5 : 3.5}
              fill={activeId === z.id ? '#007A14' : '#FFFFFF'}
              stroke={activeId === z.id ? '#007A14' : '#606663'}
              strokeWidth="1.5"
              className="cursor-pointer"
              onClick={() => setActiveId(z.id)}
            />
          ))}
        </svg>
      </div>

      {/* Overlapped narrative panel with zero height jerk */}
      <div className="crossfade-grid mt-6 border-t border-[var(--line)] pt-6">
        {ZONES.map((z) => {
          const active = z.id === activeId;
          return (
            <div
              key={z.id}
              className={`flex flex-col gap-4 md:flex-row md:items-baseline md:justify-between ${
                active ? 'crossfade-panel-active' : 'crossfade-panel-hidden'
              }`}
              aria-hidden={!active}
            >
              <div className="max-w-2xl">
                <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--ink)]">{z.title}</h3>
                <p className="mt-1.5 text-[15px] text-[var(--ink-secondary)]">{z.summary}</p>
              </div>
              <div className="shrink-0 text-[15px] font-semibold text-[var(--brand-deep)] tabular-nums">
                {z.metric}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
