import { COMPANY } from '../data/company';
import { LEGAL_DOCUMENTS } from '../data/legal';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { navigate, setCookieModalOpen } = useStore();

  return (
    <footer className="mt-16 bg-[var(--dark-surface)] pb-[72px] text-[#d4dad6] lg:pb-0">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.15fr]">
          {/* Brand & Requisites */}
          <div>
            <button type="button" onClick={() => navigate('home')} className="text-left">
              <BrandMark inverted />
            </button>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#b2bab5]">
              Поставки профессионального моечного и уборочного оборудования, собственное производство очистных систем УКО и сервисный центр в Реутове. Работаем с НДС 22% и полным пакетом документов.
            </p>
            <div className="mt-5 space-y-1 text-[13px] text-[#9ea7a1] tabular-nums">
              <p className="font-medium text-[#e5eae7]">{COMPANY.legalFullName}</p>
              <p>ИНН {COMPANY.inn}, КПП {COMPANY.kpp}, ОГРН {COMPANY.ogrn}</p>
              <p>Склад и сервис: {COMPANY.actualAddress}</p>
              <p>Юр. адрес: {COMPANY.legalAddress}</p>
            </div>
          </div>

          {/* Buyers */}
          <div>
            <h3 className="text-[14px] font-semibold text-white">Покупателям и бизнесу</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('catalog', { categoryId: 'all' })}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Каталог оборудования
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('catalog', { categoryId: 'all', promoOnly: true })}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Акции и спецпредложения
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('delivery')}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Доставка и оплата
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('service')}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Сервисный центр и ТО
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account', { accountTab: 'overview' })}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Личный кабинет
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contacts')}
                  className="text-[#b2bab5] hover:text-white"
                >
                  Контакты и реквизиты
                </button>
              </li>
            </ul>
          </div>

          {/* RF Legal */}
          <div>
            <h3 className="text-[14px] font-semibold text-white">Правовая информация РФ</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {LEGAL_DOCUMENTS.slice(0, 8).map((doc) => (
                <li key={doc.id}>
                  <button
                    type="button"
                    onClick={() => navigate('legal', { legalDoc: doc.id })}
                    className="text-left text-[#b2bab5] hover:text-white"
                  >
                    {doc.shortTitle}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('prototypes')}
                  className="text-left text-[#b2bab5] hover:text-white"
                >
                  Прототипы: телефон, планшет, ПК
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCookieModalOpen(true)}
                  className="text-left text-[#b2bab5] underline decoration-white/30 underline-offset-4 hover:text-white"
                >
                  Настройки cookie
                </button>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-[14px] font-semibold text-white">Связь и отгрузка</h3>
            <div className="mt-4 space-y-3 text-[14px] tabular-nums">
              <div>
                <a href={COMPANY.phoneTollFreeHref} className="text-[18px] font-semibold text-white hover:text-[#3ee656]">
                  {COMPANY.phoneTollFree}
                </a>
                <p className="text-[13px] text-[#9ea7a1]">Бесплатный звонок по России</p>
              </div>
              <div>
                <a href={COMPANY.phoneMoscowHref} className="text-[#e5eae7] hover:text-white">
                  {COMPANY.phoneMoscow}
                </a>
                <span className="block text-[13px] text-[#9ea7a1]">Отдел продаж и сервис</span>
              </div>
              <div>
                <a href={`mailto:${COMPANY.emailSales}`} className="text-[#e5eae7] hover:text-white">
                  {COMPANY.emailSales}
                </a>
                <span className="block text-[13px] text-[#9ea7a1]">Заявки и расчёт счетов</span>
              </div>
              <div>
                <a href={`mailto:${COMPANY.emailLegal}`} className="text-[#e5eae7] hover:text-white">
                  {COMPANY.emailLegal}
                </a>
                <span className="block text-[13px] text-[#9ea7a1]">Претензии и обращения по ПДн</span>
              </div>
              <p className="text-[13px] text-[#9ea7a1]">{COMPANY.hoursMain}</p>
            </div>
          </div>
        </div>

        {/* Bottom compliance bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-[#9ea7a1] sm:flex-row sm:items-center sm:justify-between">
          <p>{COMPANY.copyrightText}. Все цены указаны в рублях РФ с учётом НДС 22%.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('legal', { legalDoc: 'recommendations' })}
              className="hover:text-white"
            >
              Правила рекомендательных технологий
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
