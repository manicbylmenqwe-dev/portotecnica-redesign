import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CookieBanner() {
  const { consents, updateConsents, isCookieModalOpen, setCookieModalOpen, navigate } = useStore();
  const [analytics, setAnalytics] = useState(consents.analyticsCookies);
  const [recs, setRecs] = useState(consents.recommendationPersonalization);

  const acceptAll = () => {
    updateConsents({
      analyticsCookies: true,
      recommendationPersonalization: true,
      cookieBannerAnswered: true,
    });
    setCookieModalOpen(false);
  };

  const acceptNecessary = () => {
    updateConsents({
      analyticsCookies: false,
      recommendationPersonalization: false,
      cookieBannerAnswered: true,
    });
    setCookieModalOpen(false);
  };

  const saveCustom = () => {
    updateConsents({
      analyticsCookies: analytics,
      recommendationPersonalization: recs,
      cookieBannerAnswered: true,
    });
    setCookieModalOpen(false);
  };

  return (
    <>
      {!consents.cookieBannerAnswered && !isCookieModalOpen && (
        <div
          role="dialog"
          aria-label="Уведомление об использовании файлов cookie"
          className="bar-enter fixed bottom-[72px] left-4 right-4 z-40 mx-auto max-w-3xl rounded-xl border border-[var(--line-strong)] bg-white p-4 shadow-[0_14px_40px_rgba(24,26,25,0.16)] sm:p-5 lg:bottom-4"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
              Мы используем строго необходимые cookie для корзины и входа, а аналитические и рекомендательные параметры включаем только по вашему выбору. Иностранные метрики не используются.{' '}
              <button
                type="button"
                onClick={() => navigate('legal', { legalDoc: 'cookies' })}
                className="font-medium text-[var(--brand-deep)] underline"
              >
                Политика cookie
              </button>
              .
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="ui-btn h-9 rounded-lg border border-[var(--line-strong)] px-3 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                Настроить
              </button>
              <button
                type="button"
                onClick={acceptNecessary}
                className="ui-btn h-9 rounded-lg border border-[var(--line-strong)] px-3 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
              >
                Только нужные
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="ui-btn h-9 rounded-lg bg-[var(--brand-deep)] px-3.5 text-[13px] font-medium text-white hover:bg-[#006811]"
              >
                Принять
              </button>
            </div>
          </div>
        </div>
      )}

      {isCookieModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/45" onClick={() => setCookieModalOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Настройки cookie и рекомендаций"
            className="relative w-full max-w-lg rounded-xl border border-[var(--line-strong)] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
              <h2 className="text-[18px] font-semibold text-[var(--ink)]">Настройки cookie и данных</h2>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                aria-label="Закрыть окно"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[var(--bg)]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
            <div className="mt-4 divide-y divide-[var(--line)] text-[14px]">
              <div className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold text-[var(--ink)]">Необходимые cookie</p>
                  <p className="text-[13px] text-[var(--ink-secondary)]">Корзина, сравнение, город и сохранённые настройки.</p>
                </div>
                <span className="shrink-0 text-[13px] font-medium text-[var(--brand-deep)]">Всегда</span>
              </div>
              <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold text-[var(--ink)]">Аналитические cookie</p>
                  <p className="text-[13px] text-[var(--ink-secondary)]">Локальная статистика удобства интерфейса без трансграничной передачи.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--brand-deep)]"
                />
              </label>
              <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold text-[var(--ink)]">Рекомендательные технологии</p>
                  <p className="text-[13px] text-[var(--ink-secondary)]">Подбор совместимых шлангов, помп и химии на основе просмотров.</p>
                </div>
                <input
                  type="checkbox"
                  checked={recs}
                  onChange={(e) => setRecs(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--brand-deep)]"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={acceptNecessary}
                className="ui-btn h-10 rounded-lg border border-[var(--line-strong)] px-4 text-[13px] font-medium"
              >
                Отклонить необязательные
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="ui-btn h-10 rounded-lg bg-[var(--brand-deep)] px-4 text-[13px] font-medium text-white"
              >
                Сохранить выбор
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
