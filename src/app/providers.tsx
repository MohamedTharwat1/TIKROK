"use client";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

function BrandApplier() {
  const brandColor = useStore((s) => s.settings.brandColor);
  useEffect(() => {
    document.documentElement.style.setProperty("--brand", brandColor);
  }, [brandColor]);
  return null;
}

function AuthBootstrap() {
  const initAuth = useStore((s) => s.initAuth);
  useEffect(() => {
    initAuth();
  }, [initAuth]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <BrandApplier />
      <AuthBootstrap />
      {children}
    </ThemeProvider>
  );
}
