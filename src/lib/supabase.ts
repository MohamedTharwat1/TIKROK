/**
 * طبقة Supabase اختيارية.
 * التطبيق يعمل افتراضياً ببيانات محلية (zustand + localStorage).
 * لتفعيل قاعدة بيانات حقيقية ومصادقة:
 *   1) ثبّت الحزمة:  npm install @supabase/supabase-js
 *   2) انسخ .env.local.example إلى .env.local وأضف بيانات مشروعك.
 *   3) نفّذ ملف supabase/schema.sql داخل مشروع Supabase.
 *   4) استبدل استدعاءات useStore بدوال هذه الطبقة.
 */

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
};

export const isSupabaseEnabled = Boolean(
  supabaseConfig.url && supabaseConfig.anonKey
);

// مثال على التهيئة (يتطلب تثبيت @supabase/supabase-js):
//
// import { createClient } from "@supabase/supabase-js";
// export const supabase = isSupabaseEnabled
//   ? createClient(supabaseConfig.url, supabaseConfig.anonKey)
//   : null;
