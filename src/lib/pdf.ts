"use client";

import { Client } from "./types";
import { formatDate, formatMoney } from "./utils";
import { computePaymentStatus, nextDueDate, monthlyRecurringRevenue } from "./billing";

/**
 * تصدير PDF عبر طباعة المتصفح (يدعم العربية و RTL بشكل كامل).
 * تفتح نافذة منسّقة ثم تتيح حفظها كـ PDF.
 * (مكتبة jspdf مثبّتة أيضاً إن رغبت بتوليد ملف برمجياً مع خط عربي مضمّن.)
 */
export function exportClientsToPDF(clients: Client[], title = "تقرير العملاء") {
  const mrr = monthlyRecurringRevenue(clients);
  const rows = clients
    .map(
      (c, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(c.company)}</td>
        <td>${esc(c.contactName)}</td>
        <td>${esc(c.platforms.join("، "))}</td>
        <td>${esc(computePaymentStatus(c))}</td>
        <td>${formatDate(nextDueDate(c))}</td>
        <td>${formatMoney(c.monthlyFee)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">
  <title>${esc(title)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
    * { font-family: 'Tajawal', sans-serif; }
    body { padding: 32px; color: #0f172a; }
    h1 { font-size: 22px; margin: 0 0 4px; }
    .meta { color: #64748b; font-size: 13px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: right; }
    th { background: #16a34a; color: #fff; }
    tr:nth-child(even) td { background: #f8fafc; }
    .total { margin-top: 18px; font-weight: 700; font-size: 15px; }
    .footer { margin-top: 28px; color: #94a3b8; font-size: 11px; text-align: center; }
  </style></head>
  <body>
    <h1>${esc(title)}</h1>
    <div class="meta">Mohamed Tharwat — لوحة إدارة عملاء الإعلانات · تاريخ التقرير: ${formatDate(
      new Date().toISOString()
    )} · عدد العملاء: ${clients.length}</div>
    <table>
      <thead><tr>
        <th>#</th><th>الشركة</th><th>المسؤول</th><th>المنصة</th>
        <th>الدفع</th><th>التحصيل القادم</th><th>الاشتراك الشهري</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total">الإيراد الشهري المتكرر (MRR): ${formatMoney(mrr)}</div>
    <div class="footer">تم إنشاء هذا التقرير تلقائياً من لوحة إدارة عملاء الإعلانات</div>
    <script>window.onload = () => { window.print(); }</script>
  </body></html>`;

  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) {
    alert("الرجاء السماح بالنوافذ المنبثقة لتصدير PDF");
    return;
  }
  w.document.write(html);
  w.document.close();
}

function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
