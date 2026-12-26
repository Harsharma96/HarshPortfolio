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
  const topRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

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

    const duration = 1200; // Silky even pacing 00 -> 100
    let start = 0;
    let rafId = 0;
    let startRaf = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let liftTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;
    let lastVal = -1;

    // Smooth blended curve: zero harsh stall at 00/99, zero choppy jump in the middle
    const smoothEase = (t: number) => {
      const cubic = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      return 0.42 * t + 0.58 * cubic;
    };

    const tick = (now: number) => {
      if (start === 0) start = now;
      const raw = Math.min(1, (now - start) / duration);
      const p = smoothEase(raw);
      const val = Math.min(100, Math.round(p * 100));

      if (val !== lastVal) {
        lastVal = val;
        if (numRef.current) {
          numRef.current.textContent = String(val).padStart(2, "0");
        }
      }

      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${p.toFixed(4)}, 1, 1)`;
      }

      // Subtle breathing settle on center counter as it approaches 100%
      if (wordRef.current) {
        const y = (1 - p) * 14;
        const sc = 0.96 + p * 0.04;
        wordRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Ensure exact 100% crisp display before velvet curtain lift
      if (numRef.current) numRef.current.textContent = "100";
      if (barRef.current) barRef.current.style.transform = "scale3d(1, 1, 1)";

      holdTimer = setTimeout(() => {
        // Stage 1: softly lift & fade inner typography
        if (wordRef.current) {
          wordRef.current.style.transition =
            "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease";
          wordRef.current.style.transform = "translate3d(0, -32px, 0) scale(0.97)";
          wordRef.current.style.opacity = "0";
        }
        if (topRef.current) {
          topRef.current.style.transition = "opacity 280ms ease";
          topRef.current.style.opacity = "0";
        }
        if (bottomRef.current) {
          bottomRef.current.style.transition = "opacity 260ms ease";
          bottomRef.current.style.opacity = "0";
        }

        // Stage 2: silky overlapping curtain sweep upward
        liftTimer = setTimeout(() => {
          if (curtainRef.current) {
            curtainRef.current.style.transition =
              "transform 720ms cubic-bezier(0.77, 0, 0.175, 1)";
            curtainRef.current.style.transform = "translate3d(0, -100%, 0)";
          }
          document.body.style.overflow = prevOverflow;

          doneTimer = setTimeout(() => {
            setVisible(false);
          }, 760);
        }, 90);
      }, 160);
    };

    // Wait 1 frame after hydration/paint so initial frame never stutters the counter
    startRaf = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(startRaf);
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      if (liftTimer) clearTimeout(liftTimer);
      if (doneTimer) clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-[#090a0f] text-white px-5 py-6 sm:px-10 sm:py-8 lg:px-14 lg:py-10 select-none will-change-transform border-b-2 border-[var(--accent-a)]"
    >
      {/* Top minimal editorial header */}
      <div
        ref={topRef}
        className="flex items-center justify-between font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-white/75"
      >
        <span className="inline-flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ background: "var(--accent-a)" }}
          />
          Harsh
        </span>
        <span className="text-white/45">Portfolio</span>
      </div>

      {/* Center monumental smooth 00 → 100% counter */}
      <div
        ref={wordRef}
        className="flex flex-col items-center justify-center will-change-transform"
        style={{ transform: "translate3d(0, 14px, 0) scale(0.96)" }}
      >
        <div className="flex items-baseline leading-none">
          <span
            ref={numRef}
            className="font-[family-name:var(--font-sans)] font-extrabold tabular-nums tracking-[-0.06em] text-white"
            style={{
              fontSize: "clamp(4.75rem, 23vw, 13.5rem)",
              textShadow:
                "0 2px 0 #be123c, 0 4px 0 #9f1239, 0 6px 0 #7c2d12, 0 8px 0 #450a0a",
            }}
          >
            00
          </span>
          <span
            className="sunset-3d-text ml-1.5 font-[family-name:var(--font-sans)] font-extrabold leading-none"
            style={{
              fontSize: "clamp(1.7rem, 6.2vw, 4.2rem)",
            }}
          >
            %
          </span>
        </div>
        <p className="mt-2.5 sm:mt-3 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-white/45">
          .NET Developer
        </p>
      </div>

      {/* Bottom razor-sharp progress hairline synced 1:1 with counter */}
      <div ref={bottomRef} className="flex flex-col gap-3">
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
