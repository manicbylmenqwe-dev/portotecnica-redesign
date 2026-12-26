import { useState } from 'react';
import { ArrowLeft, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useStore } from '../context/StoreContext';

type DeviceMode = 'pair' | 'mobile' | 'tablet' | 'desktop';

export function PrototypesView() {
  const { navigate } = useStore();
  const [mode, setMode] = useState<DeviceMode>('pair');
  const src = `${window.location.origin}${import.meta.env.BASE_URL}?embed=1`;

  return (
    <div className="min-h-screen bg-[#151716] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="ui-btn inline-flex items-center gap-1.5 text-[13px] text-[#b2bab5] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              Вернуться на сайт
            </button>
            <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-white">
              Интерактивные прототипы: телефон, планшет и ПК
            </h1>
            <p className="mt-1 text-[13px] text-[#9ea7a1]">
              Внутри каждой рамки загружена рабочая версия сайта с живой навигацией, корзиной, фильтрами и личным кабинетом.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Выбор устройства"
            className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#202322] p-1 text-[13px]"
          >
            {(
              [
                ['pair', 'Телефон + Планшет', Tablet],
                ['mobile', 'Телефон 390×844', Smartphone],
                ['tablet', 'Планшет 768×1024', Tablet],
                ['desktop', 'ПК 1440×900', Monitor],
              ] as [DeviceMode, string, typeof Tablet][]
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                onClick={() => setMode(id)}
                className={`ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg px-3 font-medium ${
                  mode === id
                    ? 'bg-[var(--brand)] text-[#111912]'
                    : 'text-[#cbd2ce] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.7} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {mode === 'pair' && (
          <div className="mt-8 flex flex-wrap items-start justify-center gap-10">
            <DeviceFrame title="Телефон" subtitle="390 × 844 px" width={390} height={844} src={src} rounded="rounded-[34px]" />
            <DeviceFrame title="Планшет" subtitle="768 × 1024 px" width={768} height={920} src={src} rounded="rounded-[24px]" />
          </div>
        )}

        {mode === 'mobile' && (
          <div className="mt-8 flex justify-center">
            <DeviceFrame title="Телефон" subtitle="390 × 844 px" width={390} height={844} src={src} rounded="rounded-[34px]" />
          </div>
        )}

        {mode === 'tablet' && (
          <div className="mt-8 flex justify-center overflow-x-auto pb-4">
            <DeviceFrame title="Планшет" subtitle="768 × 1024 px" width={768} height={1024} src={src} rounded="rounded-[24px]" />
          </div>
        )}

        {mode === 'desktop' && (
          <div className="mt-8 overflow-x-auto pb-4">
            <div className="mx-auto w-fit">
              <DeviceFrame title="ПК (Desktop)" subtitle="1440 × 900 px" width={1440} height={900} src={src} rounded="rounded-[14px]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DeviceFrame({
  title,
  subtitle,
  width,
  height,
  src,
  rounded,
}: {
  title: string;
  subtitle: string;
  width: number;
  height: number;
  src: string;
  rounded: string;
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex items-baseline gap-2.5 text-[13px] tabular-nums">
        <span className="font-semibold text-white">{title}</span>
        <span className="text-[#9ea7a1]">{subtitle}</span>
      </div>
      <div
        className={`border-[8px] border-[#2d3230] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] overflow-hidden ${rounded}`}
        style={{ width: width + 16, maxWidth: '100%' }}
      >
        <iframe
          title={`Прототип ${title}`}
          src={src}
          style={{ width: `${width}px`, height: `${height}px`, border: 0, display: 'block' }}
        />
      </div>
    </div>
  );
}
