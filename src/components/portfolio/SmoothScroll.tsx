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

    const textPopTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
    const handleTextClick = (e: MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Skip inputs, footer monumental gradient wordmark, and interactive buttons with solid primary bg
      const el = target.closest(
        "h1, h2, h3, h4, p, span, li, blockquote, strong, em, code"
      ) as HTMLElement | null;
      if (!el) return;
      if (
        el.closest("input, textarea, select, [data-gsap='footer-wordmark'], .fill-heading-solid") ||
        el.closest("button.bg-primary, a.bg-primary") ||
        el.children.length > 0 && !el.textContent?.trim()
      ) {
        return;
      }
      // Only pop elements that directly hold readable text (avoid coloring giant layout wrappers)
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && Boolean(n.textContent?.trim())
      );
      if (!hasDirectText) return;

      const prev = textPopTimers.get(el);
      if (prev) clearTimeout(prev);
      el.classList.remove("sunset-text-pop");
      void el.offsetWidth; // restart animation cleanly on repeated click
      el.classList.add("sunset-text-pop");
      textPopTimers.set(
        el,
        setTimeout(() => {
          el.classList.remove("sunset-text-pop");
          textPopTimers.delete(el);
        }, 900)
      );
    };

    document.addEventListener("click", handleAnchorClick, { passive: false });
    document.addEventListener("click", handleTextClick, { passive: true });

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
      document.removeEventListener("click", handleTextClick);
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

