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

        // Responsive slide distance: crisp and expressive on desktop, safe & snappy on mobile
        const side = isDesktop ? 56 : 26;
        const sideSoft = isDesktop ? 38 : 20;
        const clear = { clearProps: "transform,opacity" };
        const st = (trigger: string | Element, start = "top 88%") => ({
          trigger,
          start,
          once: true,
        });

        /* ── 1. NAVBAR ───────────────────────────────────────── */
        gsap.from("[data-gsap='nav-bar']", {
          y: -16,
          duration: 0.55,
          ease: "power3.out",
          ...clear,
        });

        /* ── 2. HERO (Left Portrait ↔ Right Stack, LCP-safe opacity: 1) ── */
        gsap.from("[data-gsap='hero-portrait']", {
          x: -sideSoft,
          scale: 0.96,
          duration: 0.72,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-card']", {
          y: 22,
          scale: 0.98,
          duration: 0.68,
          delay: 0.05,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-stack']", {
          x: sideSoft,
          scale: 0.96,
          duration: 0.72,
          delay: 0.08,
          ease: "power3.out",
          ...clear,
        });
        gsap.from("[data-gsap='hero-pill']", {
          x: (i: number) => (i % 2 === 0 ? -18 : 18),
          y: 8,
          scale: 0.94,
          duration: 0.45,
          stagger: 0.045,
          delay: 0.16,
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

        /* ── 3. ABOUT (Right-sliding paragraphs + L/Center/R stats) ── */
        gsap.from("[data-gsap='about-para']", {
          x: sideSoft,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: st("#about"),
          ...clear,
        });
        gsap.from("[data-gsap='about-stat']", {
          x: (i: number) => (i === 0 ? -sideSoft : i === 2 ? sideSoft : 0),
          y: (i: number) => (i === 1 ? 28 : 10),
          opacity: 0,
          scale: 0.94,
          duration: 0.62,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: st("[data-gsap='about-stats']", "top 90%"),
          ...clear,
        });

        /* ── 4. SKILLS (Alternating Left ↔ Right card fan-in) ── */
        gsap.from("[data-gsap='skill-card']", {
          x: (i: number) => (i % 2 === 0 ? -sideSoft : sideSoft),
          y: 18,
          opacity: 0,
          scale: 0.95,
          duration: 0.6,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: st("#skills"),
          ...clear,
        });
        gsap.from("[data-gsap='skill-item']", {
          x: (i: number) => (i % 2 === 0 ? -12 : 12),
          opacity: 0,
          duration: 0.42,
          stagger: 0.025,
          ease: "power2.out",
          scrollTrigger: st("#skills", "top 82%"),
          ...clear,
        });

        /* ── 5. ACTIVITY (Strong opposing Left ↔ Right + Count-up) ── */
        gsap.from("[data-gsap='activity-left']", {
          x: -side,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          scrollTrigger: st("#activity"),
          ...clear,
        });
        gsap.from("[data-gsap='activity-right']", {
          x: side,
          opacity: 0,
          duration: 0.72,
          delay: 0.06,
          ease: "power3.out",
          scrollTrigger: st("#activity"),
          ...clear,
        });

        document.querySelectorAll<HTMLElement>("[data-gsap='count-up']").forEach((el) => {
          const target = Number(el.dataset.target || el.textContent?.replace(/[^\d]/g, "") || 0);
          if (!Number.isFinite(target) || target <= 0) return;
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 1.15,
            ease: "power2.out",
            scrollTrigger: st(el, "top 92%"),
            onUpdate: () => {
              el.textContent = String(Math.round(counter.val));
            },
          });
        });

        /* ── 5b. PROJECTS (Header + 3D Fan-In Exhibit Cards) ─── */
        gsap.from("[data-gsap='projects-header']", {
          x: -sideSoft,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: st("#work"),
          ...clear,
        });
        const workGrid = document.querySelector("[data-gsap='projects-grid']");
        if (workGrid) {
          const cards = workGrid.querySelectorAll("[data-gsap='exhibit-card']");
          const projTl = gsap.timeline({
            scrollTrigger: st(workGrid, "top 88%"),
          });
          projTl.from(cards, {
            x: (i: number) => (i % 2 === 0 ? -side * 1.15 : side * 1.15),
            y: isDesktop ? 42 : 28,
            rotateY: isDesktop ? (i: number) => (i % 2 === 0 ? 18 : -18) : 0,
            rotateZ: (i: number) => (i % 2 === 0 ? (isDesktop ? -2.8 : -1.2) : isDesktop ? 2.8 : 1.2),
            scale: isDesktop ? 0.92 : 0.96,
            opacity: 0,
            duration: 0.85,
            stagger: 0.14,
            ease: "power4.out",
            ...clear,
          });
          projTl.from(
            workGrid.querySelectorAll("[data-gsap='exhibit-wire']"),
            {
              scale: 0.92,
              y: 14,
              duration: 0.6,
              stagger: 0.12,
              ease: "power3.out",
              ...clear,
            },
            "<0.12"
          );
          projTl.from(
            workGrid.querySelectorAll("[data-gsap='exhibit-body']"),
            {
              y: 14,
              duration: 0.55,
              stagger: 0.1,
              ease: "power3.out",
              ...clear,
            },
            "<0.08"
          );
          projTl.from(
            workGrid.querySelectorAll("[data-gsap='exhibit-tech'] li"),
            {
              y: 10,
              scale: 0.9,
              duration: 0.4,
              stagger: 0.035,
              ease: "back.out(1.6)",
              ...clear,
            },
            "<0.08"
          );
          projTl.from(
            workGrid.querySelectorAll("[data-gsap='exhibit-actions']"),
            {
              y: 12,
              duration: 0.48,
              stagger: 0.1,
              ease: "power2.out",
              ...clear,
            },
            "<0.06"
          );
        }

        /* ── 6. CERTIFICATION (Left) ↔ MINDSET (Right) ───────── */
        gsap.from("[data-gsap='cert-card']", {
          x: -side,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: st("[data-gsap='cert-section']"),
          ...clear,
        });
        gsap.from("[data-gsap='cert-topic']", {
          x: (i: number) => (i % 2 === 0 ? -14 : 14),
          opacity: 0,
          scale: 0.92,
          duration: 0.42,
          stagger: 0.04,
          ease: "back.out(1.3)",
          scrollTrigger: st("[data-gsap='cert-section']", "top 82%"),
          ...clear,
        });
        gsap.from("[data-gsap='mindset-card']", {
          x: side,
          opacity: 0,
          scale: 0.96,
          duration: 0.72,
          delay: 0.06,
          ease: "power3.out",
          scrollTrigger: st("[data-gsap='cert-section']"),
          ...clear,
        });
        gsap.from("[data-gsap='mantra-word']", {
          x: 16,
          opacity: 0,
          duration: 0.42,
          stagger: 0.065,
          delay: 0.18,
          ease: "power2.out",
          scrollTrigger: st("[data-gsap='cert-section']", "top 82%"),
          ...clear,
        });

        /* ── 7. CONTACT (Main Left ↔ Details Right) ──────────── */
        gsap.from("[data-gsap='contact-main']", {
          x: -side,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: st("#contact"),
          ...clear,
        });
        gsap.from("[data-gsap='contact-detail']", {
          x: side,
          opacity: 0,
          duration: 0.58,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: st("#contact"),
          ...clear,
        });
        gsap.from("[data-gsap='social-pill']", {
          x: (i: number) => (i % 2 === 0 ? -14 : 14),
          opacity: 0,
          scale: 0.9,
          duration: 0.44,
          stagger: 0.05,
          ease: "back.out(1.4)",
          scrollTrigger: st("[data-gsap='social-row']", "top 94%"),
          ...clear,
        });

        /* ── 8. FOOTER (Monumental letter-by-letter wave!) ───── */
        gsap.from("[data-gsap='footer-card']", {
          y: 28,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: st("footer", "top 95%"),
          ...clear,
        });
        gsap.from("[data-gsap='footer-email']", {
          x: -sideSoft,
          opacity: 0,
          duration: 0.65,
          delay: 0.08,
          ease: "power3.out",
          scrollTrigger: st("footer", "top 90%"),
          ...clear,
        });
        gsap.from("[data-gsap='footer-col']", {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.1,
          ease: "power3.out",
          scrollTrigger: st("footer", "top 90%"),
          ...clear,
        });
        gsap.from("[data-gsap='footer-letter']", {
          yPercent: 115,
          rotateZ: -5,
          duration: 0.85,
          stagger: 0.075,
          delay: 0.12,
          ease: "power4.out",
          scrollTrigger: st("footer", "top 86%"),
          ...clear,
        });

        /* ── 9. CONTINUOUS SCROLL-SCRUB PARALLAX DEPTH ───────── */
        // Gives a silky scroll-linked GSAP feel on BOTH mobile and desktop
        const scrubSections = ["#about", "#skills", "#activity", "[data-gsap='cert-section']", "#contact"];
        scrubSections.forEach((selector) => {
          const el = document.querySelector(selector);
          if (!el) return;
          gsap.fromTo(
            el,
            { y: isDesktop ? 22 : 12 },
            {
              y: isDesktop ? -16 : -8,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            }
          );
        });

        const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 350);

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
