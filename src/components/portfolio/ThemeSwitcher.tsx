"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeSwitcher() {
  const [dark, setDark] = useState(true);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    // Session-only toggle: every fresh page open always starts in dark mode
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="grid h-8 w-8 sm:h-9 sm:w-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-[transform,background-color,border-color] duration-200 hover:scale-105 hover:bg-secondary active:scale-95 cursor-pointer"
    >
      {dark ? (
        <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
      )}
    </button>
  );
}
