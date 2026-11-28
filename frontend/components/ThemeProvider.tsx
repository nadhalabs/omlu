"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";

export const THEME_STORAGE_KEY = "omlu_theme";
export const THEME_PREFERENCES = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export type ResolvedTheme = Exclude<ThemePreference, "system">;

type ThemeContextValue = {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
let inMemoryPreference: ThemePreference = "system";
let cancelFallbackReveal: (() => void) | null = null;

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function getPreferenceSnapshot(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    inMemoryPreference = isThemePreference(stored) ? stored : inMemoryPreference;
    return inMemoryPreference;
  } catch {
    return inMemoryPreference;
  }
}

function getServerPreferenceSnapshot(): ThemePreference {
  return "system";
}

function subscribePreference(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener("omlu-theme-change", onChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("omlu-theme-change", onChange);
  };
}

function resolvePreference(preference: ThemePreference): ResolvedTheme {
  return preference === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : preference;
}

function applyResolvedTheme(theme: ResolvedTheme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore(subscribePreference, getPreferenceSnapshot, getServerPreferenceSnapshot);
  // Keep the server and first client render identical. The inline initializer in
  // the root layout applies the saved theme before paint, and the effect below
  // synchronizes React state immediately after hydration.
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const resolved = preference === "system" ? (media.matches ? "dark" : "light") : preference;
      setResolvedTheme(resolved);
      applyResolvedTheme(resolved);
    };
    applyTheme();
    if (preference !== "system") return;
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    cancelFallbackReveal?.();
    cancelFallbackReveal = null;
    const nextResolved = resolvePreference(next);
    const currentIsDark = document.documentElement.classList.contains("dark");
    const themeChanges = currentIsDark !== (nextResolved === "dark");
    const applyPreference = () => {
      inMemoryPreference = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // The selected theme still applies for this session when storage is unavailable.
      }
      applyResolvedTheme(nextResolved);
      window.dispatchEvent(new Event("omlu-theme-change"));
    };

    if (!themeChanges || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyPreference();
      return;
    }

    const revealDiameter = Math.ceil((Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 32) * 2.6);
    if (!document.startViewTransition) {
      const overlay = document.createElement("div");
      overlay.className = "omlu-theme-fallback-reveal";
      overlay.style.backgroundColor = nextResolved === "dark" ? "#09090b" : "#f7f7f5";
      document.body.appendChild(overlay);
      let cancelled = false;
      cancelFallbackReveal = () => { cancelled = true; overlay.remove(); };
      const reveal = overlay.animate(
        [{ maskSize: "1px 1px" }, { maskSize: `${revealDiameter}px ${revealDiameter}px` }],
        { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
      );
      void reveal.finished.then(async () => {
        if (cancelled) return;
        applyPreference();
        await overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-out" }).finished.catch(() => undefined);
        overlay.remove();
        cancelFallbackReveal = null;
      }, () => {
        if (!cancelled) applyPreference();
        overlay.remove();
        cancelFallbackReveal = null;
      });
      return;
    }

    document.documentElement.style.setProperty(
      "--omlu-theme-reveal-diameter",
      `${revealDiameter}px`,
    );
    document.documentElement.classList.add("omlu-theme-transition");
    const transition = document.startViewTransition(applyPreference);
    void transition.finished.then(
      () => document.documentElement.classList.remove("omlu-theme-transition"),
      () => document.documentElement.classList.remove("omlu-theme-transition"),
    );
  }, []);

  const value = useMemo(() => ({ preference, resolvedTheme, setPreference }), [preference, resolvedTheme, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
