import { Client, MonthPayment, PaymentMap, Platform } from "./types";
import { dueMonthKeys, dueDateForMonth } from "./billing";

function shift(days: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function waLink(num: string): string {
  return `https://wa.me/${num.replace(/[^0-9]/g, "")}`;
}

type PayPattern = "paid" | "late" | "partial" | "new_unpaid";

interface Spec {
  company: string;
  contactName: string;
  phone: string;
  platform: Platform;
  startOffset: number; // أيام مضت منذ بدء الاشتراك
  monthlyFee: number; // الاشتراك الشهري
  also?: Platform; // منصة ثانية (اختياري)
  pay: PayPattern;
  lastFollowOffset: number | null;
  nextFollowOffset: number | null;
  notes: string;
}

const specs: Spec[] = [
  { company: "متجر نون للأزياء", contactName: "خالد العتيبي", phone: "+966501112233", platform: "TikTok", also: "Meta", startOffset: -95, monthlyFee: 1500, pay: "paid", lastFollowOffset: -3, nextFollowOffset: 0, notes: "اشتراك شهري — أداء ممتاز على الفيديوهات القصيرة." },
  { company: "مطاعم الذواقة", contactName: "سارة المالكي", phone: "+966502223344", platform: "Meta", startOffset: -75, monthlyFee: 2000, pay: "partial", lastFollowOffset: -5, nextFollowOffset: 0, notes: "دفع نصف اشتراك الشهر الحالي، المتبقي قريباً." },
  { company: "عيادات الابتسامة", contactName: "د. أحمد فؤاد", phone: "+966503334455", platform: "Google", startOffset: -130, monthlyFee: 3000, pay: "late", lastFollowOffset: -10, nextFollowOffset: -2, notes: "متأخر شهرين في الدفع. يحتاج اتصال عاجل." },
  { company: "أكاديمية المهارات", contactName: "منى الزهراني", phone: "+966504445566", platform: "Meta", startOffset: -60, monthlyFee: 1200, pay: "paid", lastFollowOffset: -1, nextFollowOffset: 3, notes: "اشتراك منتظم منذ شهرين." },
  { company: "معرض الديار العقاري", contactName: "فهد القحطاني", phone: "+966505556677", platform: "Google", startOffset: -50, monthlyFee: 2500, pay: "paid", lastFollowOffset: -2, nextFollowOffset: 7, notes: "حملة عقارات سكنية، تحصيل منتظم." },
  { company: "صالون لمسة جمال", contactName: "ريم الدوسري", phone: "+966506667788", platform: "TikTok", startOffset: -40, monthlyFee: 800, pay: "late", lastFollowOffset: -7, nextFollowOffset: 0, notes: "لم يتم تحصيل اشتراك الشهر الماضي." },
  { company: "شركة الإمداد اللوجستي", contactName: "عبدالله الشهري", phone: "+966507778899", platform: "Meta", startOffset: -160, monthlyFee: 2500, pay: "paid", lastFollowOffset: -30, nextFollowOffset: 10, notes: "اشتراك طويل الأمد، تحصيل منتظم." },
  { company: "بوتيك أناقة", contactName: "لمياء الغامدي", phone: "+966508889900", platform: "Snapchat", startOffset: -12, monthlyFee: 500, pay: "new_unpaid", lastFollowOffset: -4, nextFollowOffset: 5, notes: "عميل جديد — بانتظار تحصيل أول شهر." },
  { company: "مركز اللياقة برو", contactName: "ماجد السبيعي", phone: "+966509990011", platform: "Meta", startOffset: -110, monthlyFee: 1800, pay: "late", lastFollowOffset: -6, nextFollowOffset: 1, notes: "اشتراك الشهر الحالي متأخر." },
  { company: "متجر التقنية الذكية", contactName: "نواف الحربي", phone: "+966510001122", platform: "Google", also: "Meta", startOffset: -10, monthlyFee: 3000, pay: "paid", lastFollowOffset: 0, nextFollowOffset: 14, notes: "أعلى اشتراك شهري." },
  { company: "حلويات الفرح", contactName: "هند العنزي", phone: "+966511112233", platform: "TikTok", startOffset: -150, monthlyFee: 1000, pay: "paid", lastFollowOffset: -25, nextFollowOffset: 6, notes: "اشتراك مستمر منذ خمسة أشهر." },
  { company: "عطور المسك", contactName: "بدر المطيري", phone: "+966512223344", platform: "Snapchat", startOffset: -88, monthlyFee: 1300, pay: "paid", lastFollowOffset: -2, nextFollowOffset: 2, notes: "نتائج مبيعات ممتازة في موسم الأعياد." },
  { company: "سيارات الخليج", contactName: "تركي الرشيدي", phone: "+966513334455", platform: "Meta", startOffset: -5, monthlyFee: 2800, pay: "new_unpaid", lastFollowOffset: -1, nextFollowOffset: 0, notes: "عميل جديد هذا الشهر — اشتراك معارض سيارات." },
  { company: "مكتب الاستشارات القانونية", contactName: "أ. وليد الأحمدي", phone: "+966514445566", platform: "Google", startOffset: -45, monthlyFee: 1500, pay: "paid", lastFollowOffset: -9, nextFollowOffset: 0, notes: "بحاجة لمراجعة الكلمات المفتاحية." },
];

/** يبني سجل الدفعات الشهرية حسب النمط */
function buildPayments(c: Client, pattern: PayPattern): PaymentMap {
  const keys = dueMonthKeys(c);
  const map: PaymentMap = {};
  const paid = (k: string): MonthPayment => ({
    status: "paid",
    amount: c.monthlyFee,
    date: dueDateForMonth(c, k),
  });

  keys.forEach((k, i) => {
    const isLast = i === keys.length - 1;
    const isSecondLast = i === keys.length - 2;
    switch (pattern) {
      case "paid":
        map[k] = paid(k);
        break;
      case "late":
        // متأخر: آخر شهرين غير مدفوعين (يضمن وجود شهر فات موعده)
        if (!isLast && !isSecondLast) map[k] = paid(k);
        break;
      case "partial":
        if (isLast)
          map[k] = { status: "partial", amount: Math.round(c.monthlyFee / 2), date: dueDateForMonth(c, k) };
        else map[k] = paid(k);
        break;
      case "new_unpaid":
        // عميل جديد: لا دفعات بعد
        break;
    }
  });
  return map;
}

export function buildSeedClients(): Client[] {
  return specs.map((s, i) => {
    const subscriptionStart = shift(s.startOffset);
    const base: Client = {
      id: `seed-${i + 1}`,
      company: s.company,
      contactName: s.contactName,
      whatsapp: s.phone,
      platforms: s.also ? [s.platform, s.also] : [s.platform],
      subscriptionStart,
      monthlyFee: s.monthlyFee,
      payments: {},
      lastFollowUp: s.lastFollowOffset === null ? null : shift(s.lastFollowOffset),
      nextFollowUp: s.nextFollowOffset === null ? null : shift(s.nextFollowOffset),
      notes: s.notes,
      attachments: [],
      whatsappUrl: waLink(s.phone),
      createdAt: subscriptionStart,
    };
    base.payments = buildPayments(base, s.pay);
    return base;
  });
}
