"use client";

import { useEffect, useRef, useState } from "react";

// Runs once per fresh page load/reload (skips on client-side SPA return from /admin)
let hasPlayedIntro = false;

export function IntroCounter() {
  const [visible, setVisible] = useState(() => !hasPlayedIntro);
  const numRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (hasPlayedIntro) {
      setVisible(false);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasPlayedIntro = true;
      setVisible(false);
      return;
    }

    hasPlayedIntro = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const duration = 900; // Snappy & cinematic 0 -> 100
    const start = performance.now();
    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;
    let lastVal = -1;

    // Ease-in-out quint for luxury editorial pacing
    const ease = (t: number) =>
      t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / duration);
      const p = ease(raw);
      const val = Math.round(p * 100);

      if (val !== lastVal) {
        lastVal = val;
        if (numRef.current) {
          numRef.current.textContent = String(val).padStart(2, "0");
        }
      }
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${p.toFixed(4)}, 1, 1)`;
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Dramatic short hold at 100%, then slide curtain cleanly upward
      holdTimer = setTimeout(() => {
        if (wordRef.current) {
          wordRef.current.style.transition = "transform 380ms cubic-bezier(0.76, 0, 0.24, 1), opacity 280ms ease";
          wordRef.current.style.transform = "translate3d(0, -28px, 0)";
          wordRef.current.style.opacity = "0";
        }
        if (curtainRef.current) {
          curtainRef.current.style.transition = "transform 560ms cubic-bezier(0.76, 0, 0.24, 1)";
          curtainRef.current.style.transform = "translate3d(0, -100%, 0)";
        }
        document.body.style.overflow = prevOverflow;

        doneTimer = setTimeout(() => {
          setVisible(false);
        }, 590);
      }, 110);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      if (doneTimer) clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-[#090a0f] text-white px-5 py-6 sm:px-10 sm:py-8 lg:px-14 lg:py-10 select-none will-change-transform"
    >
      {/* Top minimal editorial header */}
      <div className="flex items-center justify-between font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-white/75">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: "var(--accent-a)" }}
          />
          Harsh
        </span>
        <span className="text-white/45">Portfolio</span>
      </div>

      {/* Center monumental 00 → 100 counter */}
      <div
        ref={wordRef}
        className="flex flex-col items-center justify-center will-change-transform"
      >
        <div className="flex items-baseline leading-none">
          <span
            ref={numRef}
            className="font-[family-name:var(--font-sans)] font-extrabold tabular-nums tracking-[-0.06em] text-white"
            style={{ fontSize: "clamp(4.75rem, 23vw, 13.5rem)" }}
          >
            00
          </span>
          <span
            className="ml-1 font-[family-name:var(--font-sans)] font-extrabold leading-none"
            style={{
              fontSize: "clamp(1.6rem, 6vw, 4rem)",
              color: "var(--accent-a)",
            }}
          >
            %
          </span>
        </div>
        <p className="mt-2 sm:mt-3 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
          .NET Developer
        </p>
      </div>

      {/* Bottom razor-sharp progress hairline synced 1:1 with counter */}
      <div className="flex flex-col gap-3">
        <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <span
            ref={barRef}
            className="block h-full w-full origin-left will-change-transform"
            style={{
              transform: "scale3d(0, 1, 1)",
              background: "linear-gradient(90deg, var(--accent-a), var(--accent-b))",
            }}
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] text-white/40">
          <span>Loading Experience</span>
          <span>Harsharma</span>
        </div>
      </div>
    </div>
  );
}
