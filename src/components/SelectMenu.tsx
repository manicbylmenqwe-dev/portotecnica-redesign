import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SelectMenuProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  fullWidth?: boolean;
  heightClass?: string;
  align?: 'left' | 'right';
}

export function SelectMenu({
  value,
  options,
  onChange,
  ariaLabel,
  fullWidth = false,
  heightClass = 'h-9',
  align = 'left',
}: SelectMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = options.findIndex((o) => o.value === value);
        const nextIdx =
          e.key === 'ArrowDown'
            ? (idx + 1) % options.length
            : (idx - 1 + options.length) % options.length;
        onChange(options[nextIdx].value);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, options, value, onChange]);

  return (
    <div ref={rootRef} className={`relative ${fullWidth ? 'w-full' : 'inline-block min-w-0 max-w-full'}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`ui-btn flex items-center justify-between gap-1.5 sm:gap-2.5 rounded-lg border bg-white px-2.5 sm:px-3 text-left text-[13px] font-medium text-[var(--ink)] ${heightClass} ${
          fullWidth ? 'w-full' : 'min-w-[120px] sm:min-w-[140px] max-w-full'
        } ${
          open
            ? 'border-[var(--brand-deep)] ring-2 ring-[var(--brand-soft)]'
            : 'border-[var(--line-strong)] hover:border-[var(--ink-muted)]'
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[var(--brand-deep)]' : ''
          }`}
          strokeWidth={1.7}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`toast-enter absolute top-full z-50 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-[var(--line-strong)] bg-white p-1.5 shadow-[0_14px_36px_rgba(24,26,25,0.14)] ${
            fullWidth ? 'left-0 right-0' : align === 'right' ? 'right-0 min-w-[200px]' : 'left-0 min-w-[200px]'
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`ui-btn flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px] ${
                    active
                      ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                      : 'text-[var(--ink)] hover:bg-[var(--bg)]'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="block truncate text-[12px] font-normal text-[var(--ink-muted)] tabular-nums">
                        {opt.sublabel}
                      </span>
                    )}
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0 text-[var(--brand-deep)]" strokeWidth={2} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
