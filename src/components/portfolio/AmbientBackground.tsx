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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (orb1Ref.current) orb1Ref.current.style.transform = `translate3d(0, ${(p * 240).toFixed(1)}px, 0)`;
      if (orb2Ref.current) orb2Ref.current.style.transform = `translate3d(0, ${(-p * 220).toFixed(1)}px, 0)`;
      if (orb3Ref.current) orb3Ref.current.style.transform = `translate3d(0, ${(-p * 180).toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      <InteractiveJaalBackground />

      <div
        ref={orb1Ref}
        style={{
          background:
            "radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(99,102,241,0.08) 45%, transparent 72%)",
        }}
        className="absolute -top-[18%] left-[5%] h-[600px] w-[600px] rounded-full"
      />

      <div
        ref={orb2Ref}
        style={{
          background:
            "radial-gradient(circle, rgba(168,85,247,0.13) 0%, rgba(236,72,153,0.06) 45%, transparent 72%)",
        }}
        className="absolute top-[30%] -right-[12%] h-[640px] w-[640px] rounded-full"
      />

      <div
        ref={orb3Ref}
        style={{
          background:
            "radial-gradient(circle, rgba(52,211,153,0.14) 0%, rgba(20,184,166,0.07) 45%, transparent 72%)",
        }}
        className="absolute bottom-[0%] left-[15%] h-[600px] w-[600px] rounded-full"
      />
    </div>
  );
}
