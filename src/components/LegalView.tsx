import { LEGAL_DOCUMENTS, getLegalDoc } from '../data/legal';
import { useStore } from '../context/StoreContext';

export function LegalView() {
  const { activeLegalDoc, navigate } = useStore();
  const doc = getLegalDoc(activeLegalDoc);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:py-10">
      <h1
        className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)' }}
      >
        Правовая информация и документы РФ
      </h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[290px_1fr] lg:items-start">
        <aside className="rounded-xl border border-[var(--line)] bg-white p-2.5">
          <nav aria-label="Список документов" className="space-y-0.5">
            {LEGAL_DOCUMENTS.map((d) => {
              const active = d.id === doc.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => navigate('legal', { legalDoc: d.id })}
                  className={`block w-full rounded-lg px-3 py-2.5 text-left text-[14px] ${
                    active
                      ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand-deep)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
                  }`}
                >
                  {d.shortTitle}
                </button>
              );
            })}
          </nav>
        </aside>

        <article className="rounded-xl border border-[var(--line)] bg-white p-6 sm:p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.015em] text-[var(--ink)]">{doc.title}</h2>
          <p className="mt-2 text-[13px] text-[var(--ink-muted)] tabular-nums">
            Основание: {doc.lawRef}. Актуальная редакция от {doc.updatedAt}.
          </p>

          <div className="mt-6 space-y-6">
            {doc.sections.map((sec) => (
              <section key={sec.heading}>
                <h3 className="text-[16px] font-semibold text-[var(--ink)]">{sec.heading}</h3>
                <div className="mt-2 space-y-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  {sec.paragraphs.map((p) => (
                    <p key={p} className="max-w-[70ch]">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
