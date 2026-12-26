import { Copy, Mail, MapPin, Phone, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { COMPANY } from '../data/company';
import { useStore } from '../context/StoreContext';

export function ServiceView() {
  const { navigate } = useStore();
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:py-10">
      <h1
        className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}
      >
        Сервисный центр и ремонт
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--ink-secondary)]">
        Выполняем гарантийное, постгарантийное обслуживание и подбор запчастей для аппаратов IPC Portotecnica, Soteco, Comet, TOR, Velargos и Annovi Reverberi.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="overflow-hidden rounded-xl border border-[var(--line)]">
          <img
            src={`${import.meta.env.BASE_URL}images/service-bay.jpg`}
            alt="Сервисная зона в Реутове"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
        <div className="space-y-5 rounded-xl border border-[var(--line)] bg-white p-6">
          <div className="flex items-start gap-3">
            <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-deep)]" strokeWidth={1.6} />
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--ink)]">Диагностика и дефектовка до 2 рабочих дней</h2>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                После приёмки составляем акт дефектовки и согласовываем стоимость до начала работ.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 border-t border-[var(--line)] pt-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-deep)]" strokeWidth={1.6} />
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--ink)]">Гарантия на технику и работы</h2>
              <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                12 месяцев на новое оборудование и 6 месяцев на комплектующие. Склад оригинальных помп, уплотнений и шлангов в наличии.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'service' })}
              className="ui-btn h-11 rounded-lg bg-[var(--brand-deep)] px-5 text-[14px] font-semibold text-white hover:bg-[#006811]"
            >
              Оформить заявку в кабинете
            </button>
            <button
              type="button"
              onClick={() => navigate('legal', { legalDoc: 'warranty' })}
              className="ui-btn h-11 rounded-lg border border-[var(--line-strong)] px-5 text-[14px] font-medium text-[var(--ink)]"
            >
              Условия гарантии и возврата
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 border-t border-[var(--line)] pt-8 md:grid-cols-3 text-[14px]">
        <div>
          <h3 className="font-semibold text-[var(--ink)]">Адрес приёмки в ремонт</h3>
          <p className="mt-1.5 text-[var(--ink-secondary)]">{COMPANY.actualAddress}</p>
          <p className="mt-1 text-[var(--ink-muted)]">{COMPANY.hoursMain}</p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">Прямая связь с сервисом</h3>
          <p className="mt-1.5 tabular-nums">
            <a href={COMPANY.phoneMoscowHref} className="font-medium text-[var(--ink)] hover:text-[var(--brand-deep)]">
              {COMPANY.phoneMoscow}
            </a>
          </p>
          <p className="mt-1 text-[var(--ink-secondary)]">{COMPANY.emailSales}</p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">Порядок претензий</h3>
          <p className="mt-1.5 text-[var(--ink-secondary)]">
            Письменные претензии принимаются на {COMPANY.emailLegal} и почтой на адрес склада.
          </p>
          <button
            type="button"
            onClick={() => navigate('legal', { legalDoc: 'claims' })}
            className="mt-1.5 font-medium text-[var(--brand-deep)] underline"
          >
            Открыть регламент
          </button>
        </div>
      </div>
    </div>
  );
}

export function DeliveryView() {
  const { navigate } = useStore();
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:py-10">
      <h1
        className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}
      >
        Доставка и оплата
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--ink-secondary)]">
        Поставляем оборудование и химию по Москве, Московской области и всем регионам России с полным комплектом документов и НДС 22%.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-[var(--line)] bg-white p-6">
          <Truck className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />
          <h2 className="mt-3 text-[17px] font-semibold text-[var(--ink)]">Москва и МО</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            При заказе от 10 000 ₽ доставка в пределах МКАД выполняется бесплатно на следующий рабочий день. До 10 000 ₽ тариф составляет 500 ₽. По области рассчитывается по километражу.
          </p>
        </article>
        <article className="rounded-xl border border-[var(--line)] bg-white p-6">
          <MapPin className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />
          <h2 className="mt-3 text-[17px] font-semibold text-[var(--ink)]">Самовывоз со склада</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            Бесплатная выдача по адресу: {COMPANY.actualAddress}. График: {COMPANY.hoursMain}. Просим дождаться подтверждения резерва.
          </p>
        </article>
        <article className="rounded-xl border border-[var(--line)] bg-white p-6">
          <Truck className="h-5 w-5 text-[var(--brand-deep)]" strokeWidth={1.6} />
          <h2 className="mt-3 text-[17px] font-semibold text-[var(--ink)]">Регионы РФ через ТК</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            Отгружаем в Деловые Линии, ПЭК, СДЭК и Байкал Сервис. {COMPANY.hoursDispatch}. Трек-номер отображается в личном кабинете.
          </p>
        </article>
      </div>

      <section className="mt-8 rounded-xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <h2 className="text-[19px] font-semibold text-[var(--ink)]">Способы оплаты (по законодательству РФ)</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
          <div>
            <h3 className="font-semibold text-[var(--ink)]">Для частных лиц</h3>
            <p className="mt-1">
              Система быстрых платежей (СБП), банковские карты РФ (Мир, Visa, MasterCard), наличные курьеру или на складе. При расчёте формируется электронный кассовый чек.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--ink)]">Для юридических лиц и ИП</h3>
            <p className="mt-1">
              Безналичный расчёт по счёту с выделением {COMPANY.vatFormulaNote}. Передаём УПД, счёт-фактуру и гарантийный талон вместе с грузом либо по ЭДО.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-5 border-t border-[var(--line)] pt-5 text-[14px]">
          <button
            type="button"
            onClick={() => navigate('legal', { legalDoc: 'delivery-rules' })}
            className="font-medium text-[var(--brand-deep)] underline"
          >
            Полные правила доставки
          </button>
          <button
            type="button"
            onClick={() => navigate('legal', { legalDoc: 'offer' })}
            className="font-medium text-[var(--ink)] underline"
          >
            Публичная оферта
          </button>
          <button
            type="button"
            onClick={() => navigate('legal', { legalDoc: 'warranty' })}
            className="font-medium text-[var(--ink)] underline"
          >
            Условия возврата
          </button>
        </div>
      </section>
    </div>
  );
}

export function ContactsView() {
  const { showToast, navigate } = useStore();

  const copyRequisites = async () => {
    const text = [
      COMPANY.legalFullName,
      `ИНН: ${COMPANY.inn}`,
      `КПП: ${COMPANY.kpp}`,
      `ОГРН: ${COMPANY.ogrn}`,
      `Банк: ${COMPANY.bank}`,
      `р/с: ${COMPANY.checkingAccount}`,
      `к/с: ${COMPANY.correspondentAccount}`,
      `БИК: ${COMPANY.bik}`,
      `Юр. адрес: ${COMPANY.legalAddress}`,
      `Факт. адрес: ${COMPANY.actualAddress}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast('Реквизиты ООО «Порто Техника» скопированы');
    } catch {
      showToast('Не удалось скопировать автоматически');
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:py-10">
      <h1
        className="font-semibold tracking-[-0.025em] text-[var(--ink)]"
        style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)' }}
      >
        Контакты и реквизиты
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--ink-secondary)]">
        Открытые сведения о продавце в соответствии с законодательством Российской Федерации.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--line)] bg-white p-6">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">Склад, шоурум и связь</h2>
          <div className="mt-5 space-y-4 text-[14px]">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-deep)]" strokeWidth={1.6} />
              <div>
                <p className="font-semibold text-[var(--ink)]">Фактический адрес склада и сервиса</p>
                <p className="text-[var(--ink-secondary)]">{COMPANY.actualAddress}</p>
                <p className="text-[13px] text-[var(--ink-muted)]">{COMPANY.hoursMain}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-deep)]" strokeWidth={1.6} />
              <div className="tabular-nums">
                <a href={COMPANY.phoneTollFreeHref} className="block text-[16px] font-semibold text-[var(--ink)] hover:text-[var(--brand-deep)]">
                  {COMPANY.phoneTollFree}
                </a>
                <a href={COMPANY.phoneMoscowHref} className="block text-[var(--ink-secondary)] hover:text-[var(--ink)]">
                  {COMPANY.phoneMoscow}
                </a>
                <p className="text-[13px] text-[var(--ink-muted)]">
                  Telegram / MAX / WhatsApp: {COMPANY.phoneMobile}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-deep)]" strokeWidth={1.6} />
              <div>
                <a href={`mailto:${COMPANY.emailSales}`} className="block font-medium text-[var(--ink)] hover:text-[var(--brand-deep)]">
                  {COMPANY.emailSales}
                </a>
                <span className="block text-[13px] text-[var(--ink-muted)]">Отдел продаж и заявки на счета</span>
                <a href={`mailto:${COMPANY.emailLegal}`} className="mt-2 block font-medium text-[var(--ink)] hover:text-[var(--brand-deep)]">
                  {COMPANY.emailLegal}
                </a>
                <span className="block text-[13px] text-[var(--ink-muted)]">
                  Претензии и обращения по персональным данным
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-t border-[var(--line)] pt-5 text-[14px]">
            <a href={COMPANY.whatsappUrl} target="_blank" rel="noreferrer" className="font-medium text-[var(--brand-deep)] hover:underline">
              WhatsApp
            </a>
            <a href={COMPANY.vkUrl} target="_blank" rel="noreferrer" className="font-medium text-[var(--ink)] hover:underline">
              ВКонтакте
            </a>
            <button
              type="button"
              onClick={() => navigate('legal', { legalDoc: 'claims' })}
              className="font-medium text-[var(--ink)] hover:underline"
            >
              Порядок подачи претензий
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--line)] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">Реквизиты организации</h2>
            <button
              type="button"
              onClick={copyRequisites}
              className="ui-btn inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--line-strong)] px-3 text-[13px] font-medium text-[var(--ink)] hover:border-[var(--brand-deep)]"
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
              Скопировать
            </button>
          </div>
          <dl className="mt-4 divide-y divide-[var(--line)] text-[14px] tabular-nums">
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">Наименование</dt>
              <dd className="font-medium text-[var(--ink)]">{COMPANY.legalFullName}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">ИНН / КПП</dt>
              <dd className="text-[var(--ink)]">{COMPANY.inn} / {COMPANY.kpp}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">ОГРН</dt>
              <dd className="text-[var(--ink)]">{COMPANY.ogrn}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">ОКПО / ОКАТО</dt>
              <dd className="text-[var(--ink)]">{COMPANY.okpo} / {COMPANY.okato}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">Банк</dt>
              <dd className="text-[var(--ink)]">{COMPANY.bank}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">Расчётный счёт</dt>
              <dd className="text-[var(--ink)]">{COMPANY.checkingAccount}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">Корр. счёт</dt>
              <dd className="text-[var(--ink)]">{COMPANY.correspondentAccount}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">БИК</dt>
              <dd className="text-[var(--ink)]">{COMPANY.bik}</dd>
            </div>
            <div className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <dt className="text-[var(--ink-muted)]">Юр. адрес</dt>
              <dd className="text-[var(--ink)]">{COMPANY.legalAddress}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
