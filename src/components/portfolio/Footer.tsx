"use client";

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowRight, ArrowUp } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

export function Footer() {
  const { data } = usePortfolio();
  const { hero, contact } = data;

  const siteLinks = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Activity", href: "#activity" },
    { label: "Work", href: "#work" },
    { label: "Contact", href: "#contact" },
  ];

  const services = [
    ".NET Development",
    "Full-Stack Web",
    "ASP.NET Core",
    "Database Design",
    "Next.js UI",
  ];

  const socials = [
    contact.socials?.github ? { label: "GitHub", href: contact.socials.github } : null,
    contact.socials?.linkedin ? { label: "LinkedIn", href: contact.socials.linkedin } : null,
    contact.socials?.instagram ? { label: "Instagram", href: contact.socials.instagram } : null,
    contact.socials?.peerlist ? { label: "Peerlist", href: contact.socials.peerlist } : null,
    contact.socials?.twitter ? { label: "Twitter", href: contact.socials.twitter } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  const brandName = (hero.name || "Harsh").trim();
  const letters = brandName.split("");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="cv-auto mt-8 sm:mt-12 pb-6 sm:pb-10">
      <div
        data-gsap="footer-card"
        className="overflow-hidden rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border border-white/10 bg-[#0b0c0f] text-white px-5 pt-7 pb-5 sm:px-9 sm:pt-12 sm:pb-7 lg:px-12 lg:pt-14"
      >
        {/* Top Row: Big Email + Arrow on Left, 3 Clean Columns on Right */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
          {/* Left: Say hello + huge email + circular accent arrow */}
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-sans)] text-xs font-medium text-white/55">
              Say hello
            </p>

            <a
              href={`mailto:${contact.email}`}
              data-gsap="footer-email"
              className="group mt-2.5 inline-flex max-w-full flex-wrap items-center gap-2.5 sm:gap-3.5"
            >
              <span className="break-all font-[family-name:var(--font-sans)] text-xl xs:text-2xl sm:text-3xl lg:text-[2.15rem] xl:text-[2.5rem] font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-white/85">
                {contact.email}
              </span>
              <span
                style={{ background: "var(--accent-a)" }}
                className="grid h-9 w-9 sm:h-11 sm:w-11 shrink-0 place-items-center rounded-full text-[#090a0f] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:translate-x-1"
                aria-hidden="true"
              >
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </a>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-white/90">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                {hero.badgeText || "Available for opportunities"}
              </span>
              <span className="text-white/50">
                {contact.location || "Building worldwide"}
              </span>
            </div>
          </div>

          {/* Right: 3 Minimal Columns (Site / Services / Follow) */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8">
            <nav aria-label="Footer site links" data-gsap="footer-col">
              <p className="text-[11px] font-medium text-white/45 mb-3">Site</p>
              <ul className="space-y-2 text-xs sm:text-[13px] font-semibold text-white/90">
                {siteLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="inline-block transition-[transform,color] duration-200 hover:translate-x-1 hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div data-gsap="footer-col">
              <p className="text-[11px] font-medium text-white/45 mb-3">Services</p>
              <ul className="space-y-2 text-xs sm:text-[13px] font-semibold text-white/90">
                {services.map((srv) => (
                  <li key={srv} className="text-white/80">
                    {srv}
                  </li>
                ))}
              </ul>
            </div>

            <div data-gsap="footer-col">
              <p className="text-[11px] font-medium text-white/45 mb-3">Follow</p>
              <ul className="space-y-2 text-xs sm:text-[13px] font-semibold text-white/90">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-block transition-[transform,color] duration-200 hover:translate-x-1 hover:text-white"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="mt-8 sm:mt-12 border-t border-white/12" aria-hidden="true" />

        {/* Monumental Interactive Wordmark — Tight editorial grotesk, mouse wave, ZERO clipping */}
        <InteractiveWordmark name={brandName} letters={letters} />

        {/* Bottom Hairline Bar */}
        <div className="border-t border-white/12 pt-4 sm:pt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] sm:text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {brandName}. {hero.role || ".NET Developer"} Portfolio.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group inline-flex items-center gap-1.5 font-semibold text-white/80 transition-colors duration-200 hover:text-white cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}

/* ───────── Monumental Interactive Mouse-Wave Wordmark (zero shadow, zero blur, zero clip) ───────── */

function InteractiveWordmark({ name, letters }: { name: string; letters: string[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const centersRef = useRef<number[]>([]);
  const reducedRef = useRef(false);

  const measureCenters = useCallback(() => {
    centersRef.current = charRefs.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    });
  }, []);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("resize", measureCenters, { passive: true });
    return () => {
      window.removeEventListener("resize", measureCenters);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [measureCenters]);

  const resetLetters = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    charRefs.current.forEach((el) => {
      if (!el) return;
      el.style.transition =
        "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), color 380ms ease";
      el.style.transform = "translate3d(0, 0, 0) scale(1) rotateZ(0deg)";
      el.style.color = "";
    });
    if (dotRef.current) {
      dotRef.current.style.transition = "transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)";
      dotRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
    }
    if (barRef.current) {
      barRef.current.style.opacity = "0";
      barRef.current.style.transform = "translate3d(0, 0, 0) scaleX(0.15)";
    }
  }, []);

  const handlePointerEnter = () => {
    if (reducedRef.current) return;
    measureCenters();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedRef.current || e.pointerType !== "mouse") return;
    if (!centersRef.current.length) measureCenters();

    const mx = e.clientX;
    const wrapRect = wrapRef.current?.getBoundingClientRect();
    const spanWidth = wrapRect?.width || 800;
    const sigma = Math.max(95, spanWidth * 0.16);

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;

      charRefs.current.forEach((el, idx) => {
        if (!el) return;
        const cx = centersRef.current[idx] ?? mx;
        const dx = mx - cx;
        const influence = Math.exp(-(dx * dx) / (2 * sigma * sigma));
        const lift = -influence * 0.13; // em
        const sc = 1 + influence * 0.1;
        const tilt = Math.max(-5, Math.min(5, (-dx / sigma) * 4.5 * influence));

        el.style.transition =
          "transform 110ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease";
        el.style.transform = `translate3d(0, ${lift.toFixed(4)}em, 0) scale(${sc.toFixed(3)}) rotateZ(${tilt.toFixed(2)}deg)`;

        if (influence > 0.52) {
          el.style.color = "var(--accent-a)";
        } else if (influence > 0.22) {
          el.style.color = "var(--accent-b)";
        } else {
          el.style.color = "";
        }
      });

      if (dotRef.current) {
        const dr = dotRef.current.getBoundingClientRect();
        const ddx = mx - (dr.left + dr.width / 2);
        const dinf = Math.exp(-(ddx * ddx) / (2 * sigma * sigma));
        dotRef.current.style.transition = "transform 120ms ease-out";
        dotRef.current.style.transform = `translate3d(0, ${(-dinf * 0.18).toFixed(4)}em, 0) scale(${(1 + dinf * 0.42).toFixed(3)})`;
      }

      if (barRef.current && wrapRect) {
        const rel = Math.max(0, Math.min(1, (mx - wrapRect.left) / wrapRect.width));
        barRef.current.style.opacity = "1";
        barRef.current.style.transform = `translate3d(${((rel - 0.5) * 65).toFixed(2)}%, 0, 0) scaleX(0.32)`;
      }
    });
  };

  const triggerWave = () => {
    if (reducedRef.current) return;
    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      setTimeout(() => {
        el.style.transition =
          "transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1), color 200ms ease";
        el.style.transform = "translate3d(0, -0.14em, 0) scale(1.1)";
        el.style.color = idx % 2 === 0 ? "var(--accent-a)" : "var(--accent-b)";
        setTimeout(() => {
          el.style.transition =
            "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), color 350ms ease";
          el.style.transform = "translate3d(0, 0, 0) scale(1) rotateZ(0deg)";
          el.style.color = "";
        }, 200);
      }, idx * 55);
    });
  };

  // Adaptive sizing so both short ("Harsh") and longer names stay monumental without clipping
  const len = Math.max(3, name.length);
  const maxVw = Math.min(20.5, 108 / len);

  return (
    <div
      ref={wrapRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetLetters}
      onClick={triggerWave}
      role="presentation"
      className="relative select-none pt-8 pb-4 sm:pt-12 sm:pb-6 lg:pt-14 lg:pb-8 cursor-pointer"
    >
      {/* Clean mask with generous headroom so animated lifts & curves NEVER clip */}
      <div className="overflow-hidden pt-[0.22em] pb-[0.14em] px-[0.04em]">
        <p
          aria-label={name}
          className="flex items-baseline justify-center sm:justify-start font-[family-name:var(--font-sans)] font-extrabold leading-[1.06] tracking-[-0.045em] text-white"
          style={{
            fontSize: `clamp(3.6rem, ${maxVw.toFixed(1)}vw, 15.5rem)`,
          }}
        >
          {letters.map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              data-gsap="footer-letter"
              className="inline-block will-change-transform"
            >
              <span
                ref={(el) => {
                  charRefs.current[idx] = el;
                }}
                className="inline-block origin-bottom will-change-transform"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          ))}
          <span
            data-gsap="footer-letter"
            aria-hidden="true"
            className="inline-block will-change-transform"
          >
            <span
              ref={dotRef}
              className="inline-block h-[0.16em] w-[0.16em] ml-[0.045em] rounded-full align-baseline will-change-transform"
              style={{ background: "var(--accent-a)" }}
            />
          </span>
        </p>
      </div>

      {/* Subtle cursor-tracking gradient hairline accent under wordmark */}
      <div className="relative mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/8" aria-hidden="true">
        <span
          ref={barRef}
          className="block h-full w-full origin-center opacity-0 transition-[transform,opacity] duration-200 ease-out"
          style={{
            background: "linear-gradient(90deg, transparent, var(--accent-a), var(--accent-b), transparent)",
            transform: "translate3d(0, 0, 0) scaleX(0.15)",
          }}
        />
      </div>
    </div>
  );
}
