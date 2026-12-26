"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;
    let lastPercent = -1;

    const update = () => {
      rafId = null;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }

      const shouldShow = scrollY > 260;
      setShowScrollTop((prev) => (prev === shouldShow ? prev : shouldShow));

      const nextPercent = Math.round(progress * 100);
      if (nextPercent !== lastPercent) {
        lastPercent = nextPercent;
        setScrollPercent(nextPercent);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollPercent / 100) * circumference;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[100] h-[3.5px] bg-transparent pointer-events-none">
        <div
          ref={barRef}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full origin-left bg-gradient-to-r from-emerald-400 via-sky-400 to-primary"
        />
      </div>

      <div
        className={`fixed bottom-5 right-4 sm:bottom-7 sm:right-7 z-50 transition-[opacity,transform] duration-250 ease-out ${
          showScrollTop
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-75 translate-y-4 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={scrollToTop}
          tabIndex={showScrollTop ? 0 : -1}
          title={`Scroll to top (${scrollPercent}%)`}
          aria-label={`Scroll back to top (${scrollPercent}%)`}
          className="group relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-border/80 bg-card/95 text-foreground shadow-[0_12px_32px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:scale-110 hover:-translate-y-0.5 active:scale-95 hover:border-primary/60 cursor-pointer"
        >
          <svg className="absolute inset-0 -rotate-90 h-full w-full p-1" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r={radius} className="stroke-muted" strokeWidth="2.5" fill="transparent" />
            <circle
              cx="22"
              cy="22"
              r={radius}
              className="stroke-primary transition-[stroke-dashoffset] duration-150"
              strokeWidth="2.5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <ArrowUp className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-primary transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-mono font-bold text-foreground opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100 border border-border/70">
            {scrollPercent}%
          </span>
        </button>
      </div>
    </>
  );
}
