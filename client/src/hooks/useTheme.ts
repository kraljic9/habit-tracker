import { useEffect, useState } from "react";

export type ThemePreset = "default" | "midnight-emerald" | "cyberpunk";
export type ThemeMode = "dark" | "light";

const THEME_STORAGE_KEY = "themePreset";
const MODE_STORAGE_KEY = "themeMode";

export function useTheme(
  defaultTheme: ThemePreset = "default",
  defaultMode: ThemeMode = "dark"
) {
  const [theme, setTheme] = useState<ThemePreset>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemePreset | null;
      return saved || defaultTheme;
    } catch {
      return defaultTheme;
    }
  });

  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(MODE_STORAGE_KEY) as ThemeMode | null;
      return saved || defaultMode;
    } catch {
      return defaultMode;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    document.documentElement.classList.toggle("dark", mode === "dark");
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, [mode]);

  return {
    theme,
    setTheme,
    mode,
    setMode,
    isDarkMode: mode === "dark",
    setIsDarkMode: (dark: boolean) => setMode(dark ? "dark" : "light"),
  };
}