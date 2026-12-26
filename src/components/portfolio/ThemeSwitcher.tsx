"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Palette, Sun } from "lucide-react";

export type AccentTheme = "mono" | "ocean" | "emerald" | "sunset" | "iris";

export const ACCENT_THEMES: Array<{
  id: AccentTheme;
  label: string;
  swatch: string;
  dotA: string;
  dotB: string;
}> = [
  {
    id: "mono",
    label: "Mono",
    swatch: "linear-gradient(135deg, #18181b 0%, #71717a 100%)",
    dotA: "#52525b",
    dotB: "#a1a1aa",
  },
  {
    id: "ocean",
    label: "Ocean",
    swatch: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
    dotA: "#0ea5e9",
    dotB: "#6366f1",
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
    dotA: "#10b981",
    dotB: "#06b6d4",
  },
  {
    id: "sunset",
    label: "Sunset",
    swatch: "linear-gradient(135deg, #f43f5e 0%, #f97316 100%)",
    dotA: "#f43f5e",
    dotB: "#f97316",
  },
  {
    id: "iris",
    label: "Iris",
    swatch: "linear-gradient(135deg, #8b5cf6 0%, #38bdf8 100%)",
    dotA: "#8b5cf6",
    dotB: "#38bdf8",
  },
];

const THEME_KEY = "harsh_theme";
const ACCENT_KEY = "harsh_accent";

export function ThemeSwitcher() {
  const [dark, setDark] = useState(false);
  const [accent, setAccent] = useState<AccentTheme>("ocean");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    setDark(root.classList.contains("dark"));
    const savedAccent = (root.dataset.accent || localStorage.getItem(ACCENT_KEY) || "ocean") as AccentTheme;
    if (ACCENT_THEMES.some((t) => t.id === savedAccent)) {
      setAccent(savedAccent);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    const root = document.documentElement;
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  const selectAccent = (id: AccentTheme) => {
    setAccent(id);
    document.documentElement.dataset.accent = id;
    try {
      localStorage.setItem(ACCENT_KEY, id);
    } catch {
      // ignore
    }
  };

  const activeTheme = ACCENT_THEMES.find((t) => t.id === accent) || ACCENT_THEMES[1];

  return (
    <div ref={wrapRef} className="relative flex items-center gap-1.5 shrink-0">
      {/* Dark / Light Mode Toggle */}
      <button
        type="button"
        onClick={toggleDark}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        title={dark ? "Light mode" : "Dark mode"}
        className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full border border-border bg-card text-foreground transition-[transform,background-color,border-color] duration-200 hover:scale-105 hover:bg-secondary active:scale-95 cursor-pointer"
      >
        {dark ? (
          <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        )}
      </button>

      {/* Minimal Multi-Color Palette Picker Toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Choose theme color"
        aria-expanded={open}
        aria-haspopup="menu"
        title={`Theme color: ${activeTheme.label}`}
        className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full border border-border bg-card transition-[transform,border-color] duration-200 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <span
          className="h-4 w-4 sm:h-4.5 sm:w-4.5 rounded-full border border-white/40"
          style={{ background: activeTheme.swatch }}
          aria-hidden="true"
        />
      </button>

      {/* Minimal Flat Popover Menu */}
      {open && (
        <div
          role="menu"
          aria-label="Theme palettes"
          className="absolute right-0 top-11 z-50 w-44 rounded-2xl border border-border bg-card p-2.5 text-card-foreground"
        >
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-border">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              <Palette className="h-3 w-3" aria-hidden="true" />
              Theme
            </span>
            <button
              type="button"
              onClick={toggleDark}
              className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground hover:bg-secondary cursor-pointer"
            >
              {dark ? "Dark" : "Light"}
            </button>
          </div>

          <div className="mt-2 grid gap-1">
            {ACCENT_THEMES.map((t) => {
              const active = t.id === accent;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    selectAccent(t.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left font-mono text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10 dark:border-white/20"
                    style={{ background: t.swatch }}
                    aria-hidden="true"
                  />
                  <span className="flex-1">{t.label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: t.dotA }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
