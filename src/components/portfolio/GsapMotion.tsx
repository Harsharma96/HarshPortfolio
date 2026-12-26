"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false });

export function GsapMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        isDesktop: "(min-width: 768px)",
      },
      (context) => {
        const { motionOk, isDesktop } = context.conditions as {
          motionOk: boolean;
          isDesktop: boolean;
        };
        if (!motionOk) return;

        // Clear any leftover inline transform on completion for crisp hover transitions
        const clear = { clearProps: "transform,opacity" };
        const st = (trigger: string | Element, start = "top 86%") => ({
          trigger,
          start,
          once: true,
        });

        /* ── 1. NAVBAR ───────────────────────────────────────── */
        gsap.from("[data-gsap='nav-bar']", {
          y: -14,
          duration: 0.55,
          ease: "power3.out",
          ...clear,
        });

        /* ── 2. HERO (LCP-safe: opacity stays 1 so LCP is instant!) ── */
        gsap.from("[data-gsap='hero-portrait']", {
          y: 16,
          scale: 0.97,
          duration: 0.72,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-card']", {
          y: 18,
          duration: 0.68,
          delay: 0.06,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-stack']", {
          y: 18,
          duration: 0.68,
          delay: 0.12,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-pill']", {
          y: 12,
          scale: 0.94,
          duration: 0.45,
          stagger: 0.045,
          delay: 0.18,
          ease: "power2.out",
          ...clear,
        });

        // Subtle desktop magnetic pull on primary CTA buttons
        const cleanups: Array<() => void> = [];
        if (isDesktop) {
          document.querySelectorAll<HTMLElement>("[data-gsap='magnetic']").forEach((btn) => {
            const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
            const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
            let rect: DOMRect | null = null;

            const onEnter = () => {
              rect = btn.getBoundingClientRect();
            };
            const onMove = (e: PointerEvent) => {
              if (e.pointerType !== "mouse" || !rect) return;
              const rx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
              const ry = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
              xTo(Math.max(-8, Math.min(8, rx)));
              yTo(Math.max(-6, Math.min(6, ry)));
            };
            const onLeave = () => {
              rect = null;
              xTo(0);
              yTo(0);
            };

            btn.addEventListener("pointerenter", onEnter);
            btn.addEventListener("pointermove", onMove);
            btn.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              btn.removeEventListener("pointerenter", onEnter);
              btn.removeEventListener("pointermove", onMove);
              btn.removeEventListener("pointerleave", onLeave);
            });
          });
        }

        /* ── 3. ABOUT ────────────────────────────────────────── */
        gsap.from("[data-gsap='about-para']", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: st("#about"),
          ...clear,
        });
        gsap.from("[data-gsap='about-stat']", {
          y: 28,
          opacity: 0,
          scale: 0.94,
          duration: 0.6,
          stagger: 0.09,
          ease: "back.out(1.25)",
          scrollTrigger: st("[data-gsap='about-stats']", "top 88%"),
          ...clear,
        });

        /* ── 4. SKILLS ───────────────────────────────────────── */
        gsap.from("[data-gsap='skill-card']", {
          y: 28,
          opacity: 0,
          scale: 0.95,
          duration: 0.58,
          stagger: 0.065,
          ease: "power3.out",
          scrollTrigger: st("#skills"),
          ...clear,
        });
        gsap.from("[data-gsap='skill-item']", {
          x: -8,
          opacity: 0,
          duration: 0.4,
          stagger: 0.025,
          ease: "power2.out",
          scrollTrigger: st("#skills", "top 80%"),
          ...clear,
        });

        /* ── 5. ACTIVITY (GitHub & LeetCode + Counter Roll!) ── */
        gsap.from("[data-gsap='activity-left']", {
          x: isDesktop ? -26 : 0,
          y: isDesktop ? 0 : 22,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: st("#activity"),
          ...clear,
        });
        gsap.from("[data-gsap='activity-right']", {
          x: isDesktop ? 26 : 0,
          y: isDesktop ? 0 : 22,
          opacity: 0,
          duration: 0.7,
          delay: 0.08,
          ease: "power3.out",
          scrollTrigger: st("#activity"),
          ...clear,
        });

        // Smooth animated number count-up for numeric counters
        document.querySelectorAll<HTMLElement>("[data-gsap='count-up']").forEach((el) => {
          const target = Number(el.dataset.target || el.textContent?.replace(/[^\d]/g, "") || 0);
          if (!Number.isFinite(target) || target <= 0) return;
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 1.1,
            ease: "power2.out",
            scrollTrigger: st(el, "top 92%"),
            onUpdate: () => {
              el.textContent = String(Math.round(counter.val));
            },
          });
        });

        /* ── 5b. PROJECTS HEADER ─────────────────────────────── */
        gsap.from("[data-gsap='projects-header']", {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: st("#work"),
          ...clear,
        });

        /* ── 6. CERTIFICATION & MINDSET ──────────────────────── */
        gsap.from("[data-gsap='cert-card']", {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: st("[data-gsap='cert-section']"),
          ...clear,
        });
        gsap.from("[data-gsap='cert-topic']", {
          y: 12,
          opacity: 0,
          scale: 0.9,
          duration: 0.42,
          stagger: 0.04,
          ease: "back.out(1.4)",
          scrollTrigger: st("[data-gsap='cert-section']", "top 82%"),
          ...clear,
        });
        gsap.from("[data-gsap='mindset-card']", {
          y: 28,
          opacity: 0,
          scale: 0.95,
          duration: 0.7,
          delay: 0.08,
          ease: "power3.out",
          scrollTrigger: st("[data-gsap='cert-section']"),
          ...clear,
        });
        gsap.from("[data-gsap='mantra-word']", {
          y: 10,
          opacity: 0,
          duration: 0.4,
          stagger: 0.07,
          delay: 0.2,
          ease: "power2.out",
          scrollTrigger: st("[data-gsap='cert-section']", "top 80%"),
          ...clear,
        });

        /* ── 7. CONTACT ──────────────────────────────────────── */
        gsap.from("[data-gsap='contact-main']", {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: st("#contact"),
          ...clear,
        });
        gsap.from("[data-gsap='contact-detail']", {
          x: isDesktop ? 24 : 0,
          y: isDesktop ? 0 : 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: st("#contact"),
          ...clear,
        });
        gsap.from("[data-gsap='social-pill']", {
          y: 12,
          opacity: 0,
          scale: 0.9,
          duration: 0.42,
          stagger: 0.05,
          ease: "back.out(1.5)",
          scrollTrigger: st("[data-gsap='social-row']", "top 92%"),
          ...clear,
        });

        /* ── 8. FOOTER ───────────────────────────────────────── */
        gsap.from("[data-gsap='footer-card']", {
          y: 22,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: st("footer", "top 94%"),
          ...clear,
        });

        // Refresh ScrollTrigger positions once fonts/images settle
        const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 400);

        return () => {
          clearTimeout(refreshTimer);
          cleanups.forEach((fn) => fn());
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return null;
}
