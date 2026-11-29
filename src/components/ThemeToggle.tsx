"use client";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { useLang } from "@/lib/i18n";
import { THEME_KEY, type Theme } from "@/lib/theme";

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const getTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "classic" ? "classic" : "scoala");
const getServerTheme = (): Theme => "scoala";

function applyTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  listeners.forEach((l) => l());
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  // React (dev StrictMode remount) may reset <html> attributes; re-apply the saved value before paint.
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if ((saved === "classic" || saved === "scoala") && saved !== getTheme()) {
        document.documentElement.setAttribute("data-theme", saved);
        listeners.forEach((l) => l());
      }
    } catch {}
  }, []);

  const toClassic = theme === "scoala";
  return (
    <button
      type="button"
      onClick={() => applyTheme(toClassic ? "classic" : "scoala")}
      className={`px-3 py-2 rounded-lg border border-line bg-panel text-xs font-semibold text-muted hover:text-fg hover:border-line-hover transition whitespace-nowrap ${className}`}
      title={t.themeTitle}
    >
      <span aria-hidden="true">◐ </span>{toClassic ? t.themeClassic : t.themeSchool}
    </button>
  );
}
