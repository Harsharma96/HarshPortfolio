"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { IntroCounter } from "./IntroCounter";

const GsapMotion = dynamic(
  () => import("./GsapMotion").then((m) => m.GsapMotion),
  { ssr: false }
);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [enableMotion, setEnableMotion] = useState(false);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (
        target &&
        target.hash &&
        target.hash.startsWith("#") &&
        target.origin === window.location.origin
      ) {
        const targetElement = document.querySelector(target.hash);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
          window.history.pushState(null, "", target.hash);
        }
      }
    };

    document.addEventListener("click", handleAnchorClick, { passive: false });

    // Defer GSAP + ScrollTrigger out of the initial TBT critical window.
    // Activates immediately on first scroll/touch/pointer interaction or idle.
    let activated = false;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const cleanupTriggers = () => {
      window.removeEventListener("scroll", activate);
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("touchstart", activate);
      window.removeEventListener("wheel", activate);
      window.removeEventListener("keydown", activate);
      window.removeEventListener("mousemove", activate);
    };

    const activate = () => {
      if (activated) return;
      activated = true;
      cleanupTriggers();
      if (idleId !== null && "cancelIdleCallback" in window) {
        (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
      setEnableMotion(true);
    };

    window.addEventListener("scroll", activate, { passive: true, once: true });
    window.addEventListener("pointerdown", activate, { passive: true, once: true });
    window.addEventListener("touchstart", activate, { passive: true, once: true });
    window.addEventListener("wheel", activate, { passive: true, once: true });
    window.addEventListener("keydown", activate, { passive: true, once: true });
    window.addEventListener("mousemove", activate, { passive: true, once: true });

    // Fallback idle activation after initial load settles (well past Lighthouse TBT window)
    if ("requestIdleCallback" in window) {
      idleId = (
        window as Window & {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(() => {
        timerId = setTimeout(activate, 4500);
      }, { timeout: 5000 });
    } else {
      timerId = setTimeout(activate, 5000);
    }

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      cleanupTriggers();
      if (idleId !== null && "cancelIdleCallback" in window) {
        (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, []);

  return (
    <>
      <IntroCounter />
      {enableMotion && <GsapMotion />}
      {children}
    </>
  );
}

