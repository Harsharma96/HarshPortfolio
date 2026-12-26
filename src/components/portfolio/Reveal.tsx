"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  scale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "140px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cappedDelay = Math.min(Math.round(delay * 600), 120);

  return (
    <div
      ref={ref}
      style={cappedDelay > 0 && !visible ? { transitionDelay: `${cappedDelay}ms` } : undefined}
      className={`transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2.5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Card({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  const isDark =
    className.includes("bg-[#") ||
    className.includes("bg-black") ||
    className.includes("bg-primary");

  return (
    <div
      className={`group/card relative rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border transition-colors duration-200 ease-out ${
        isDark
          ? "border-white/10 bg-[#090a0f] text-white shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
          : "bg-card border-border shadow-[var(--shadow-card)] text-card-foreground"
      } ${
        hover
          ? isDark
            ? "md:hover:border-white/30 md:hover:shadow-[0_24px_50px_rgba(0,0,0,0.5)] md:hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200"
            : "md:hover:border-primary/50 md:hover:shadow-[var(--shadow-lift)] md:hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200"
          : ""
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] opacity-0 transition-opacity duration-300 ease-out group-hover/card:opacity-100 ${
          isDark
            ? "bg-gradient-to-br from-white/10 via-primary/10 to-sky-400/10"
            : "bg-gradient-to-br from-primary/10 via-transparent to-sky-400/10"
        }`}
      />
      {children}
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground shadow-xs transition-colors duration-200 hover:border-primary/40 hover:text-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-primary/80" aria-hidden="true" />
      {children}
    </span>
  );
}

const HEADING_TEXT =
  "font-[family-name:var(--font-display)] text-2xl sm:text-4xl lg:text-5xl font-bold uppercase leading-[1.02] tracking-tight";

// Outline → solid left-to-right scroll fill animation.
// Runs 100% off-main-thread via CSS scroll-driven animation (`animation-timeline: view()`),
// with a lightweight IntersectionObserver fallback for older browsers.
export function FillHeading({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip fallback observer when native CSS scroll-driven animation is supported
    if (
      typeof CSS !== "undefined" &&
      CSS.supports &&
      CSS.supports("animation-timeline: view()")
    ) {
      return;
    }

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setFilled(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFilled(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative w-fit ${className}`}>
      <h2
        className={HEADING_TEXT}
        style={{
          WebkitTextFillColor: "transparent",
          WebkitTextStroke: "1.5px color-mix(in oklab, currentColor 45%, transparent)",
        }}
      >
        {children}
      </h2>
      <span
        aria-hidden="true"
        data-filled={filled ? "true" : "false"}
        className={`fill-heading-solid absolute inset-0 block pointer-events-none ${HEADING_TEXT}`}
      >
        {children}
      </span>
    </div>
  );
}

export function SectionHeading({
  children,
  kicker,
  aside,
}: {
  children: ReactNode;
  kicker?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2 sm:gap-3">
        {kicker ? (
          <div>
            <Label>{kicker}</Label>
          </div>
        ) : null}
        <FillHeading>{children}</FillHeading>
      </div>
      {aside}
    </div>
  );
}
