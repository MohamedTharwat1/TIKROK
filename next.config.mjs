/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // تصدير الموقع كملفات ثابتة لرفعها على الاستضافة المشتركة (Hostinger) — مؤكَّد أنه يعمل
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  // معرّف build ثابت وآمن (يتجنّب أسماء مجلدات تبدأ بشَرطة تعطّل الاستخراج)
  generateBuildId: async () => "tagg",
};

export default nextConfig;
