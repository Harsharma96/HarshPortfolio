"use client";

import dynamic from "next/dynamic";
import { useEffect, type ReactNode } from "react";

const GsapMotion = dynamic(
  () => import("./GsapMotion").then((m) => m.GsapMotion),
  { ssr: false }
);

export function SmoothScroll({ children }: { children: ReactNode }) {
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
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return (
    <>
      <GsapMotion />
      {children}
    </>
  );
}
