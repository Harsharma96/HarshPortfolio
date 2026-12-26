"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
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
  const wordmarkText = "HARSHARMA";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="cv-auto mt-8 sm:mt-12 pb-6 sm:pb-10">
      <div
        data-gsap="footer-card"
        className="relative overflow-hidden rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border border-white/10 bg-[#0b0c0f] text-white px-5 pt-7 pb-5 sm:px-9 sm:pt-10 sm:pb-6 lg:px-12 lg:pt-12"
      >
        {/* Top Row: Big Email + Arrow on Left, 3 Clean Columns on Right */}
        <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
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
        <div className="relative z-10 mt-6 sm:mt-8 border-t border-white/12" aria-hidden="true" />

        {/* Monumental Full-Width Clean Wordmark + Cinematic Mouse Spotlight (ZERO stroke artifacts, ZERO clipping) */}
        <CinematicWordmark name={wordmarkText} />

        {/* Bottom Hairline Bar */}
        <div className="relative z-10 border-t border-white/12 pt-3.5 sm:pt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] sm:text-xs text-white/50">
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

  // Container-query width (`cqw`) scales HARSHARMA. cleanly edge-to-edge on EVERY screen size
  const wordClasses =
    "block whitespace-nowrap uppercase font-[family-name:var(--font-sans)] font-extrabold leading-[1.08] tracking-[-0.045em] px-[0.06em]";

  const fontSizeStyle: React.CSSProperties = {
    fontSize: "clamp(2.4rem, 14.2cqw, 16rem)",
  };

  return (
    <div
      ref={stageRef}
      data-gsap="footer-wordmark"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role="presentation"
      className="relative z-10 w-full flex flex-col items-center justify-center py-3 sm:py-5 lg:py-6 select-none cursor-pointer overflow-visible"
      style={{ containerType: "inline-size" }}
    >
      {/* Inner 3D tilt plane — ZERO text-stroke, ZERO overlapping triangle artifacts, ZERO clipping */}
      <div
        ref={tiltRef}
        className="relative inline-grid place-items-center overflow-visible"
        style={{ transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)" }}
      >
        {/* Base Layer: Razor-sharp sculpted solid editorial white (exact studio look!) */}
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

        {/* Spotlight Overlay: Vibrant liquid theme gradient revealed smoothly by mouse lens */}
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

      {/* Subtle cursor-tracking gradient hairline accent */}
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
