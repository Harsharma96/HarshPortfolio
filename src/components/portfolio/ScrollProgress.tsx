"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const circleRef = useRef<SVGCircleElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(
      (entries) => {
        setFooterInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.1 }
    );
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let rafId: number | null = null;
    let maxScroll = 0;
    let lastVisible = false;
    let lastPercent = -1;

    const recalc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      rafId = null;
      if (maxScroll === 0) recalc();
      const scrollY = window.scrollY;
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

      // Pure GPU transform — zero React re-render
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${progress.toFixed(4)}, 1, 1)`;
      }

      // Direct DOM update for SVG ring — zero React re-render while scrolling
      const nextPercent = Math.round(progress * 100);
      if (nextPercent !== lastPercent) {
        lastPercent = nextPercent;
        if (circleRef.current) {
          circleRef.current.style.strokeDashoffset = String(
            circumference - (nextPercent / 100) * circumference
          );
        }
        if (percentRef.current) {
          percentRef.current.textContent = `${nextPercent}%`;
        }
        if (buttonRef.current) {
          buttonRef.current.title = `Scroll to top (${nextPercent}%)`;
        }
      }

      const shouldShow = scrollY > 260;
      if (shouldShow !== lastVisible) {
        lastVisible = shouldShow;
        setShowScrollTop(shouldShow);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener("load", recalc, { once: true });
    window.addEventListener("resize", recalc, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("load", recalc);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [circumference]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[100] h-[3px] bg-transparent pointer-events-none">
        <div
          ref={barRef}
          style={{
            transform: "scale3d(0, 1, 1)",
            background: "linear-gradient(90deg, var(--accent-a), var(--accent-b))",
          }}
          className="h-full w-full origin-left will-change-transform"
        />
      </div>

      <div
        className={`fixed bottom-5 right-4 sm:bottom-7 sm:right-7 z-50 transition-[opacity,transform] duration-200 ease-out ${
          showScrollTop && !footerInView
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-3 pointer-events-none"
        }`}
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={scrollToTop}
          tabIndex={showScrollTop && !footerInView ? 0 : -1}
          title="Scroll to top"
          aria-label="Scroll back to top"
          className="group relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-border/80 bg-card text-foreground transition-transform duration-150 hover:scale-105 active:scale-95 hover:border-primary/60 cursor-pointer"
        >
          <svg className="absolute inset-0 -rotate-90 h-full w-full p-1" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r={radius} className="stroke-muted" strokeWidth="2.5" fill="transparent" />
            <circle
              ref={circleRef}
              cx="22"
              cy="22"
              r={radius}
              className="stroke-primary"
              strokeWidth="2.5"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <ArrowUp className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-primary transition-transform duration-150 group-hover:-translate-y-0.5" aria-hidden="true" />
          <span
            ref={percentRef}
            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-card px-2 py-0.5 text-[10px] font-mono font-bold text-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 border border-border/70"
          >
            0%
          </span>
        </button>
      </div>
    </>
  );
}
