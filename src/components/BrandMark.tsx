interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <polygon
          points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11"
          fill={inverted ? '#00BB1C' : '#00BB1C'}
        />
        <polygon
          points="13.2,6.2 22.8,6.2 29.8,13.2 29.8,22.8 22.8,29.8 13.2,29.8 6.2,22.8 6.2,13.2"
          fill={inverted ? '#181A19' : '#FFFFFF'}
        />
        <g stroke="#00BB1C" strokeWidth="2.1" strokeLinecap="round">
          <line x1="18" y1="7.5" x2="18" y2="28.5" />
          <line x1="7.5" y1="18" x2="28.5" y2="18" />
          <line x1="10.6" y1="10.6" x2="25.4" y2="25.4" />
          <line x1="25.4" y1="10.6" x2="10.6" y2="25.4" />
        </g>
        <circle cx="18" cy="18" r="3.4" fill={inverted ? '#181A19' : '#FFFFFF'} />
        <circle cx="18" cy="18" r="1.8" fill="#00BB1C" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-semibold tracking-[-0.025em] ${
            compact ? 'text-[17px]' : 'text-[20px]'
          } ${inverted ? 'text-white' : 'text-[var(--ink)]'}`}
        >
          portotecnica.su
        </span>
      </span>
    </span>
  );
}
