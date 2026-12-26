"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import { ThemeSwitcher } from "./ThemeSwitcher";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Activity", href: "#activity" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const { data } = usePortfolio();
  const { hero } = data;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      const nextScrolled = window.scrollY > 24;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionIds = ["home", "about", "skills", "activity", "work", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <nav
        aria-label="Main"
        data-gsap="nav-bar"
        className={`mx-auto w-full max-w-[1780px] 2xl:max-w-[1920px] border px-4 py-2.5 sm:py-3 transition-colors duration-200 sm:px-6 xl:px-8 ${
          open
            ? "rounded-3xl border-border/60 bg-background/95 md:bg-background/90"
            : "rounded-full " +
              (scrolled
                ? "border-border/50 bg-background/95 md:bg-background/80"
                : "border-transparent bg-transparent")
        }`}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <a
            href="#home"
            className="font-[family-name:var(--font-display)] truncate text-lg font-bold uppercase tracking-tight text-foreground transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
          >
            {hero.name}
            <span className="text-primary">.</span>
          </a>

          <ul className="hidden shrink-0 items-center gap-6 md:flex">
            {links.map((l) => {
              const isActive = activeSection === l.href.replace("#", "");
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group relative inline-block text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {l.label}
                    <span
                      style={{ background: "linear-gradient(90deg, var(--accent-a), var(--accent-b))" }}
                      className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-300 ease-out ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
            <li>
              <ThemeSwitcher />
            </li>
          </ul>

          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeSwitcher />
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary/70 active:scale-95 cursor-pointer"
            >
              {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div
          className={`grid overflow-hidden transition-[grid-template-rows,opacity,margin] duration-250 ease-out md:hidden ${
            open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <ul className="min-h-0 grid gap-1 border-t border-border pt-3">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className="block rounded-2xl px-3 py-3 text-sm font-semibold uppercase tracking-[0.15em] transition-colors hover:bg-secondary"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
