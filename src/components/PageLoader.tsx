import { useEffect, useState } from 'react';

export function PageLoader() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');

  useEffect(() => {
    const isEmbed = new URLSearchParams(window.location.search).get('embed') === '1';
    if (isEmbed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      return;
    }
    const t1 = window.setTimeout(() => setPhase('leaving'), 620);
    const t2 = window.setTimeout(() => setPhase('done'), 940);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--dark-surface)] transition-opacity duration-300 ${
        phase === 'leaving' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="loader-mark flex flex-col items-center gap-4">
        <svg width="52" height="52" viewBox="0 0 36 36" fill="none">
          <polygon points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11" fill="#00BB1C" />
          <polygon points="13.2,6.2 22.8,6.2 29.8,13.2 29.8,22.8 22.8,29.8 13.2,29.8 6.2,22.8 6.2,13.2" fill="#181A19" />
          <g stroke="#00BB1C" strokeWidth="2.1" strokeLinecap="round">
            <line x1="18" y1="7.5" x2="18" y2="28.5" />
            <line x1="7.5" y1="18" x2="28.5" y2="18" />
            <line x1="10.6" y1="10.6" x2="25.4" y2="25.4" />
            <line x1="25.4" y1="10.6" x2="10.6" y2="25.4" />
          </g>
          <circle cx="18" cy="18" r="3.4" fill="#181A19" />
          <circle cx="18" cy="18" r="1.8" fill="#00BB1C" />
        </svg>
        <span className="text-[20px] font-semibold tracking-[-0.025em] text-white">portotecnica.su</span>
      </div>
      <div className="mt-6 h-[2px] w-44 overflow-hidden rounded-full bg-white/15">
        <div className="loader-line-fill h-full w-full bg-[var(--brand)]" />
      </div>
    </div>
  );
}
