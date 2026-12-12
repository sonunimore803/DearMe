"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { applyTheme, useThemeStore } from "@/store/useThemeStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);
  const setHydrated = useAppStore((s) => s.setHydrated);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    setHydrated();
  }, [setHydrated]);

  return <>{children}</>;
}