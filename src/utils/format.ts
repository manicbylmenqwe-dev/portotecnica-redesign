import { COMPANY } from '../data/company';
import type { Order } from '../types';

export function formatRub(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} ₽`;
}

export function calcVat22(amountWithVat: number): number {
  return Math.round((amountWithVat * 22) / 122);
}

export function calcDiscountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function pluralRu(count: number, one: string, few: string, many: string): string {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

export function downloadOrderDocument(order: Order, kind: 'invoice' | 'upd' | 'receipt' | 'warranty'): void {
  const titleMap = {
    invoice: `Счёт на оплату к заказу ${order.id}`,
    upd: `УПД (универсальный передаточный документ) к заказу ${order.id}`,
    receipt: `Кассовый чек 54-ФЗ к заказу ${order.id}`,
    warranty: `Гарантийный талон к заказу ${order.id}`,
  };

  const rows = order.items
    .map(
      (item, idx) =>
        `<tr>
          <td style="padding:8px;border:1px solid #d4d8d6;text-align:center;">${idx + 1}</td>
          <td style="padding:8px;border:1px solid #d4d8d6;">${item.name}<br><small style="color:#606663;">Арт. ${item.sku}</small></td>
          <td style="padding:8px;border:1px solid #d4d8d6;text-align:right;">${item.quantity} шт.</td>
          <td style="padding:8px;border:1px solid #d4d8d6;text-align:right;">${formatRub(item.price)}</td>
          <td style="padding:8px;border:1px solid #d4d8d6;text-align:right;">${formatRub(item.price * item.quantity)}</td>
        </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<title>${titleMap[kind]}</title>
<style>
  body{font-family:Arial,sans-serif;color:#181a19;max-width:820px;margin:32px auto;padding:0 24px;line-height:1.45;}
  h1{font-size:20px;margin:0 0 8px;}
  .meta{font-size:13px;color:#434946;margin-bottom:20px;}
  table{width:100%;border-collapse:collapse;font-size:13px;margin:16px 0;}
  th{background:#f5f7f6;text-align:left;padding:8px;border:1px solid #d4d8d6;}
  .note{margin-top:20px;padding:12px;background:#f5f7f6;font-size:12px;color:#434946;border-left:3px solid #007a14;}
</style>
</head>
<body>
  <h1>${titleMap[kind]}</h1>
  <div class="meta">
    Продавец: ${COMPANY.legalFullName}<br/>
    ИНН ${COMPANY.inn} / КПП ${COMPANY.kpp} / ОГРН ${COMPANY.ogrn}<br/>
    Банк: ${COMPANY.bank}, р/с ${COMPANY.checkingAccount}, БИК ${COMPANY.bik}, к/с ${COMPANY.correspondentAccount}<br/>
    Адрес склада: ${COMPANY.actualAddress}, тел. ${COMPANY.phoneTollFree}
  </div>
  <div class="meta">
    <strong>Покупатель:</strong> ${order.companyName ? `${order.companyName} (ИНН ${order.companyInn ?? 'не указан'})` : 'Физическое лицо'}<br/>
    <strong>Дата заказа:</strong> ${order.createdAt}<br/>
    <strong>Адрес доставки:</strong> ${order.deliveryAddress}
    ${order.receiptNumber ? `<br/><strong>Фискальный документ:</strong> ${order.receiptNumber}, ${order.fiscalSign ?? ''}` : ''}
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:40px;text-align:center;">№</th>
        <th>Наименование товара</th>
        <th style="width:80px;text-align:right;">Кол-во</th>
        <th style="width:120px;text-align:right;">Цена</th>
        <th style="width:130px;text-align:right;">Сумма</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="text-align:right;font-size:14px;margin:4px 0;">Доставка: <strong>${order.deliveryCost === 0 ? 'Бесплатно' : formatRub(order.deliveryCost)}</strong></p>
  <p style="text-align:right;font-size:16px;margin:4px 0;">Итого к оплате: <strong>${formatRub(order.total)}</strong></p>
  <p style="text-align:right;font-size:13px;color:#434946;margin:4px 0;">В том числе НДС 22% (22/122): <strong>${formatRub(order.vatAmount)}</strong></p>
  <div class="note">
    Демонстрационная печатная форма прототипа интерфейса ${COMPANY.brandName}. Ставка НДС 22% указана в соответствии с ФЗ № 425-ФЗ от 28.11.2025. Срок возврата для физлиц по дистанционному договору составляет 7 календарных дней (ст. 26.1 ЗоЗПП).
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${kind}-${order.id}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
