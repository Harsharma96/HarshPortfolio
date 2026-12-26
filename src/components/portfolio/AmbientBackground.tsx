"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const InteractiveJaalBackground = dynamic(
  () => import("./InteractiveJaalBackground").then((m) => m.InteractiveJaalBackground),
  { ssr: false }
);

const MouseColorFlow = dynamic(
  () => import("./MouseColorFlow").then((m) => m.MouseColorFlow),
  { ssr: false }
);

export function AmbientBackground() {
  const orb1Ref = useRef<HTMLDivElement | null>(null);
  const orb2Ref = useRef<HTMLDivElement | null>(null);
  const orb3Ref = useRef<HTMLDivElement | null>(null);
  const [mountJaal, setMountJaal] = useState(false);

  useEffect(() => {
    const canRunDesktopFx =
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !window.matchMedia("(hover: none) and (pointer: coarse)").matches &&
      window.innerWidth >= 768;

    if (!canRunDesktopFx) {
      return;
    }

    // Defer InteractiveJaalBackground JS download & canvas init out of initial TBT window.
    // Never even downloads the chunk on mobile devices!
    let activated = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const activateJaal = () => {
      if (activated) return;
      activated = true;
      window.removeEventListener("mousemove", activateJaal);
      window.removeEventListener("scroll", activateJaal);
      window.removeEventListener("pointerdown", activateJaal);
      if (timerId !== null) clearTimeout(timerId);
      setMountJaal(true);
    };

    window.addEventListener("mousemove", activateJaal, { passive: true, once: true });
    window.addEventListener("scroll", activateJaal, { passive: true, once: true });
    window.addEventListener("pointerdown", activateJaal, { passive: true, once: true });
    timerId = setTimeout(activateJaal, 4500);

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
      window.removeEventListener("mousemove", activateJaal);
      window.removeEventListener("scroll", activateJaal);
      window.removeEventListener("pointerdown", activateJaal);
      window.removeEventListener("load", recalc);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", onScroll);
      if (timerId !== null) clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Only mounts (and downloads chunk) on desktop after TBT window */}
        {mountJaal && <InteractiveJaalBackground />}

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

      {/* Desktop silky multi-color flowing cursor ribbon (zero mobile download, zero TBT) */}
      {mountJaal && <MouseColorFlow />}
    </>
  );
}

