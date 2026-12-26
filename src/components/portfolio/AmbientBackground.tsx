"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

const InteractiveJaalBackground = dynamic(
  () => import("./InteractiveJaalBackground").then((m) => m.InteractiveJaalBackground),
  { ssr: false }
);

export function AmbientBackground() {
  const orb1Ref = useRef<HTMLDivElement | null>(null);
  const orb2Ref = useRef<HTMLDivElement | null>(null);
  const orb3Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Keep orbs static on touch/mobile devices & reduced-motion for silky 60/120fps scrolling
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return;
    }

    let rafId: number | null = null;
    let maxScroll = 0;

    const recalc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      rafId = null;
      if (maxScroll === 0) recalc();
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (orb1Ref.current) orb1Ref.current.style.transform = `translate3d(0, ${(p * 220).toFixed(1)}px, 0)`;
      if (orb2Ref.current) orb2Ref.current.style.transform = `translate3d(0, ${(-p * 200).toFixed(1)}px, 0)`;
      if (orb3Ref.current) orb3Ref.current.style.transform = `translate3d(0, ${(-p * 160).toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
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
  }, []);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Lightweight zero-JS gently drifting grid for mobile (crisp 120fps, 0% JS CPU) */}
      <div
        className="absolute -inset-6 md:hidden opacity-45 animate-grid-drift"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(100,116,139,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Full interactive Jaal canvas (desktop only) */}
      <div className="hidden md:block absolute inset-0">
        <InteractiveJaalBackground />
      </div>

      <div
        ref={orb1Ref}
        style={{
          background:
            "radial-gradient(circle, var(--accent-a-soft) 0%, transparent 70%)",
        }}
        className="absolute -top-[18%] left-[5%] h-[460px] w-[460px] md:h-[640px] md:w-[640px] rounded-full transition-[background] duration-500"
      />

      <div
        ref={orb2Ref}
        style={{
          background:
            "radial-gradient(circle, var(--accent-b-soft) 0%, transparent 70%)",
        }}
        className="absolute top-[28%] -right-[12%] h-[460px] w-[460px] md:h-[660px] md:w-[660px] rounded-full transition-[background] duration-500"
      />

      <div
        ref={orb3Ref}
        style={{
          background:
            "radial-gradient(circle, var(--accent-c-soft) 0%, transparent 70%)",
        }}
        className="absolute bottom-[0%] left-[15%] h-[460px] w-[460px] md:h-[620px] md:w-[620px] rounded-full transition-[background] duration-500"
      />
    </div>
  );
}
