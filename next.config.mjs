/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // تصدير الموقع كملفات ثابتة لرفعها على الاستضافة المشتركة (Hostinger)
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
