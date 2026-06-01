export type Platform = "TikTok" | "Meta" | "Google" | "Snapchat";

// حالة الدفع تُحسب آلياً من شبكة الأشهر (لا تُخزَّن)
export type PaymentStatus = "تم الدفع" | "لم يتم الدفع" | "متأخر" | "دفعة جزئية";

// حالة دفع شهر واحد
export type PayState = "paid" | "partial" | "unpaid";

export interface MonthPayment {
  status: PayState;
  amount: number; // المبلغ المحصّل لهذا الشهر
  date?: string | null; // تاريخ التحصيل (ISO)
}

// خريطة الدفعات الشهرية: المفتاح "YYYY-MM"
export type PaymentMap = Record<string, MonthPayment>;

export interface Attachment {
  id: string;
  name: string;
  url?: string;
}

export interface Client {
  id: string;
  company: string; // اسم الشركة
  contactName: string; // اسم المسؤول
  whatsapp: string; // رقم الواتساب
  platforms: Platform[]; // المنصات الإعلانية (واحدة أو أكثر)
  subscriptionStart: string; // تاريخ بدء الاشتراك (ISO) — يحدد يوم التحصيل
  monthlyFee: number; // الاشتراك الشهري
  payments: PaymentMap; // سجل الدفعات الشهرية
  lastFollowUp: string | null; // تاريخ آخر متابعة (ISO)
  nextFollowUp: string | null; // تاريخ المتابعة القادمة (ISO)
  notes: string; // ملاحظات
  attachments: Attachment[]; // ملفات مرفقة
  whatsappUrl: string; // رابط الواتساب
  createdAt: string; // تاريخ الإضافة (ISO)
}

export type AlertType =
  | "follow-today"
  | "billing-3"
  | "billing-today"
  | "payment-late";

export interface AppAlert {
  id: string;
  clientId: string;
  type: AlertType;
  title: string;
  description: string;
  severity: "info" | "warning" | "danger";
  date: string; // ISO of the relevant date
}

export interface Settings {
  brandColor: string;
  logoText: string;
  logoDataUrl?: string;
  autoBackup: boolean;
  notifyFollowUps: boolean;
  notifyPackages: boolean;
  notifyPayments: boolean;
  desktopNotifications: boolean; // إشعارات المتصفح/سطح المكتب
}
