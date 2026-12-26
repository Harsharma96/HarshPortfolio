"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowRight, ArrowUp } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";

export function Footer() {
  const { data } = usePortfolio();
  const { hero, contact } = data;

  const brandName = (hero.name || "Harsh").trim();
  const wordmarkText = "HARSHARMA";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="cv-auto pt-6 sm:pt-12 pb-5 sm:pb-10">
      <div
        data-gsap="footer-card"
        className="relative overflow-hidden rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border border-white/10 bg-[#0b0c0f] text-white px-4 pt-5 pb-4 sm:px-9 sm:pt-10 sm:pb-6 lg:px-12 lg:pt-12"
      >
        {/* Top Row: Clean Email CTA Bar on Mobile, Editorial Open Layout on Desktop */}
        <div className="relative z-10 min-w-0">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <p className="font-[family-name:var(--font-sans)] text-[11px] sm:text-xs font-medium text-white/55">
              Say hello
            </p>
            <span className="inline-flex sm:hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              {hero.badgeText || "Available"}
            </span>
          </div>

          <a
            href={`mailto:${contact.email}`}
            data-gsap="footer-email"
            className="group mt-3 sm:mt-2.5 flex w-full sm:w-auto max-w-full items-center justify-between sm:justify-start gap-2.5 sm:gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition-colors duration-200 hover:border-[var(--accent-a)]/50 active:scale-[0.99] sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
          >
            <span className="min-w-0 truncate sm:overflow-visible font-[family-name:var(--font-sans)] text-[clamp(0.88rem,4.3vw,1.25rem)] sm:text-3xl lg:text-[2.35rem] xl:text-[2.75rem] font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-white/85">
              {contact.email}
            </span>
            <span
              style={{ background: "var(--accent-a)" }}
              className="grid h-8 w-8 sm:h-11 sm:w-11 shrink-0 place-items-center rounded-full text-[#090a0f] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:translate-x-1"
              aria-hidden="true"
            >
              <ArrowRight className="h-3.5 w-3.5 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </a>

          <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] sm:text-xs">
            <span className="hidden sm:inline-flex items-center gap-2 font-semibold text-white/90">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              {hero.badgeText || "Available for opportunities"}
            </span>
            <span className="text-white/50">
              {contact.location || "Building worldwide"}
            </span>
          </div>
        </div>

        {/* Hairline Divider */}
        <div
          className="relative z-10 mt-5 sm:mt-8 border-t border-white/10"
          aria-hidden="true"
        />

        {/* Monumental Full-Width Clean Wordmark + Cinematic Mouse Spotlight */}
        <CinematicWordmark name={wordmarkText} />

        {/* Bottom Hairline Bar (clean single row, zero overlap!) */}
        <div className="relative z-10 border-t border-white/10 pt-3.5 sm:pt-4 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-white/55">
          <p className="min-w-0 truncate">
            © {new Date().getFullYear()} {brandName}
            <span className="hidden sm:inline">. {hero.role || ".NET Developer"} Portfolio.</span>
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group shrink-0 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 font-semibold text-white/90 transition-colors duration-200 hover:border-[var(--accent-a)]/50 hover:text-white cursor-pointer active:scale-95"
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

/* ───────── Full-Width Clean Editorial Wordmark + Cinematic Color Spotlight ───────── */

function CinematicWordmark({ name }: { name: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 50, y: 50, active: false });
  const currentRef = useRef({ x: 50, y: 50, rx: 0, ry: 0 });
  const [hovering, setHovering] = useState(false);
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  const step = () => {
    const t = targetRef.current;
    const c = currentRef.current;

    const targetRx = t.active ? (0.5 - t.y / 100) * 10 : 0;
    const targetRy = t.active ? (t.x / 100 - 0.5) * 10 : 0;

    c.x += (t.x - c.x) * 0.14;
    c.y += (t.y - c.y) * 0.14;
    c.rx += (targetRx - c.rx) * 0.12;
    c.ry += (targetRy - c.ry) * 0.12;

    if (revealRef.current) {
      const radius = t.active ? "260px" : "210px";
      const mask = `radial-gradient(circle ${radius} at ${c.x.toFixed(1)}% ${c.y.toFixed(1)}%, #000 0%, #000 45%, transparent 100%)`;
      revealRef.current.style.webkitMaskImage = mask;
      revealRef.current.style.maskImage = mask;
    }

    if (tiltRef.current) {
      tiltRef.current.style.transform = `perspective(1200px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) translate3d(${((c.x - 50) * 0.12).toFixed(1)}px, ${((c.y - 50) * 0.06).toFixed(1)}px, 0)`;
    }

    if (lineRef.current) {
      lineRef.current.style.transform = `translate3d(${((c.x - 50) * 0.72).toFixed(1)}%, 0, 0) scaleX(${t.active ? 0.45 : 0.18})`;
      lineRef.current.style.opacity = t.active ? "1" : "0.3";
    }

    const done =
      !t.active &&
      Math.abs(c.rx) < 0.05 &&
      Math.abs(c.ry) < 0.05 &&
      Math.abs(t.x - c.x) < 0.15 &&
      Math.abs(t.y - c.y) < 0.15;

    if (done) {
      rafRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(step);
  };

  const kick = () => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(step);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    targetRef.current = { x, y, active: true };
    if (!hovering) setHovering(true);
    kick();
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 50, y: 50, active: false };
    setHovering(false);
    kick();
  };

  const handleClick = () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlash(true);
    flashTimer.current = setTimeout(() => setFlash(false), 900);
  };

  const wordClasses =
    "block whitespace-nowrap uppercase font-[family-name:var(--font-sans)] font-extrabold leading-[1.08] tracking-[-0.045em] px-[0.06em]";

  const fontSizeStyle: React.CSSProperties = {
    fontSize: "clamp(1.95rem, 14.5cqw, 16rem)",
  };

  return (
    <div
      ref={stageRef}
      data-gsap="footer-wordmark"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role="presentation"
      className="relative z-10 w-full flex flex-col items-center justify-center py-2.5 sm:py-5 lg:py-6 select-none cursor-pointer overflow-visible"
      style={{ containerType: "inline-size" }}
    >
      <div
        ref={tiltRef}
        className="relative inline-grid place-items-center overflow-visible"
        style={{ transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)" }}
      >
        <h2
          aria-label={name}
          className={`${wordClasses} col-start-1 row-start-1 text-center`}
          style={{
            ...fontSizeStyle,
            backgroundImage: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 68%, #cbd5e1 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {name}
          <span
            aria-hidden="true"
            className="inline-block align-baseline ml-[0.03em] h-[0.13em] w-[0.13em] rounded-full"
            style={{ background: "var(--accent-a)" }}
          />
        </h2>

        <span
          ref={revealRef}
          aria-hidden="true"
          className={`${wordClasses} col-start-1 row-start-1 text-center pointer-events-none transition-opacity duration-500 ${
            flash ? "opacity-100" : hovering ? "opacity-100" : "opacity-0"
          }`}
          style={{
            ...fontSizeStyle,
            backgroundImage:
              "linear-gradient(115deg, var(--accent-a) 0%, var(--accent-b) 55%, var(--accent-a) 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitMaskImage: flash
              ? "none"
              : "radial-gradient(circle 220px at 50% 50%, #000 0%, #000 45%, transparent 100%)",
            maskImage: flash
              ? "none"
              : "radial-gradient(circle 220px at 50% 50%, #000 0%, #000 45%, transparent 100%)",
          }}
        >
          {name}
          <span
            className="inline-block align-baseline ml-[0.03em] h-[0.13em] w-[0.13em] rounded-full"
            style={{ background: "var(--accent-b)" }}
          />
        </span>
      </div>

      <div className="relative mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <span
          ref={lineRef}
          className="block h-full w-full origin-center"
          style={{
            background: "linear-gradient(90deg, transparent, var(--accent-a), var(--accent-b), transparent)",
            transform: "translate3d(0, 0, 0) scaleX(0.18)",
            opacity: 0.3,
          }}
        />
      </div>
    </div>
  );
}
