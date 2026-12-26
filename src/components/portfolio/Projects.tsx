"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Card, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import type { ProjectItem, ProjectVisual } from "@/data/portfolioDefaults";

const ACCENT = "var(--accent-a)";
const ACCENT_2 = "var(--accent-b)";
const VISUALS: Exclude<ProjectVisual, "auto">[] = ["dashboard", "modules", "mobile", "landing"];

const ENTRY_PER_CARD = 0.34;
const HOLD_FACTOR = 0.22;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

export function Projects() {
  const { data } = usePortfolio();
  const { project } = data;
  const items = project.items || [];
  const isDesktop = useIsDesktop();

  return (
    <section id="work" className="mt-4 sm:mt-5 scroll-mt-28">
      <div data-gsap="projects-header">
        <Card className="p-4 sm:p-8 xl:p-10 rounded-2xl sm:rounded-3xl">
          <SectionHeading
            kicker={project.kicker}
            aside={
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <span style={{ color: ACCENT }}>{String(items.length).padStart(2, "0")}</span>{" "}
                {items.length === 1 ? "Exhibit" : "Exhibits"}
              </p>
            }
          >
            {project.heading}
          </SectionHeading>
        </Card>
      </div>

      {items.length > 0 &&
        (isDesktop ? <ExhibitTrack items={items} /> : <MobileStack items={items} />)}
    </section>
  );
}

/* ───────── Desktop: Scroll-driven 3D Exhibit Stage (no cut-off, no stuck opacity:0) ───────── */

function ExhibitTrack({ items }: { items: ProjectItem[] }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const vpRectRef = useRef<DOMRect | null>(null);
  const ringRafRef = useRef<number | null>(null);
  const hoveringRef = useRef(false);

  const [layout, setLayout] = useState({ w: 1280, h: 800, distance: 0 });
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    hoveringRef.current = hovering;
  }, [hovering]);

  const perCard = items.length >= 4 ? 0.24 : ENTRY_PER_CARD;
  const entry = Math.max(0.5, items.length * perCard) * layout.h;
  const hold = HOLD_FACTOR * layout.h;
  const total = Math.max(1, entry + layout.distance + hold);
  const entryEnd = entry / total;
  const panEnd = (entry + layout.distance) / total;

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !viewportRef.current) return;
      const vp = viewportRef.current;
      const vpW = vp.clientWidth || window.innerWidth;
      const vpH = vp.clientHeight || window.innerHeight;
      const distance = Math.max(0, trackRef.current.scrollWidth - vpW);
      setLayout((prev) =>
        Math.abs(prev.w - vpW) < 2 &&
        Math.abs(prev.h - vpH) < 2 &&
        Math.abs(prev.distance - distance) < 2
          ? prev
          : { w: vpW, h: vpH, distance }
      );
    };
    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [items.length]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId: number | null = null;
    let current = 0;
    let target = 0;
    let animating = false;
    let lastActive = -1;

    const getScrollProgress = () => {
      const outer = outerRef.current;
      if (!outer) return 0;
      const rect = outer.getBoundingClientRect();
      // Pre-start slightly before sticky locks so Exhibit 01 is already gliding in smoothly!
      const preStart = Math.min(window.innerHeight * 0.42, 340);
      const scrollable = Math.max(1, rect.height - window.innerHeight + preStart);
      return clamp01((preStart - rect.top) / scrollable);
    };

    const applyProgress = (p: number) => {
      if (reduced) p = 1;

      const travel = Math.min(layout.w * 0.44, 480);
      const panRange = Math.max(0.001, panEnd - entryEnd);
      const panP = layout.distance > 0 ? clamp01((p - entryEnd) / panRange) : 0;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${(-panP * layout.distance).toFixed(1)}px, 0, 0)`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scale3d(${Math.max(0.04, p).toFixed(4)}, 1, 1)`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(clamp01(1 - p / 0.65).toFixed(3));
      }

      let settledCount = 0;
      const n = items.length;
      const spanPerCard = n > 1 ? entryEnd / (n + 0.55) : entryEnd * 0.72;

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const r0 = i * spanPerCard * 0.78;
        const r1 = Math.min(entryEnd, r0 + spanPerCard * 1.45);
        const rawT = clamp01((p - r0) / Math.max(0.001, r1 - r0));
        const t = easeOutCubic(rawT);

        if (rawT > 0.45) settledCount++;

        // Balanced alternating 3D fly-in for 2 cards; sweeping right-to-left for 3+
        const dir = n === 2 ? (i === 0 ? -1 : 1) : 1;
        const x = (1 - t) * travel * dir * (n === 2 ? 0.58 : 0.88);
        const y = (1 - t) * (i === 0 ? 52 : 76);
        const ry = (1 - t) * (dir === -1 ? 26 : -28);
        const rz = (1 - t) * (dir === -1 ? -4.5 : 5);
        const sc = 0.86 + 0.14 * t;
        // Never leave the very first card completely invisible!
        const minOpacity = i === 0 ? 0.35 : 0.12;
        const op = minOpacity + (1 - minOpacity) * clamp01(rawT * 1.45);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
      }

      const activeIdx = Math.max(1, Math.min(n, settledCount || 1));
      if (counterRef.current && activeIdx !== lastActive) {
        lastActive = activeIdx;
        counterRef.current.textContent = `${String(activeIdx).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      }
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        applyProgress(current);
        animating = false;
        rafId = null;
        return;
      }
      current += diff * 0.14;
      applyProgress(current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = getScrollProgress();
      if (!animating) {
        animating = true;
        if (rafId === null) rafId = requestAnimationFrame(tick);
      }
    };

    // Initial position measured off the mount tick to prevent forced reflow/TBT
    const initRaf = requestAnimationFrame(() => {
      current = target = getScrollProgress();
      applyProgress(current);
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [items.length, layout.w, layout.h, layout.distance, entryEnd, panEnd, total]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ringRef.current) return;
    if (!vpRectRef.current && viewportRef.current) {
      vpRectRef.current = viewportRef.current.getBoundingClientRect();
    }
    const r = vpRectRef.current;
    if (!r) return;
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    if (ringRafRef.current !== null) cancelAnimationFrame(ringRafRef.current);
    ringRafRef.current = requestAnimationFrame(() => {
      ringRafRef.current = null;
      if (ringRef.current) {
        const s = hoveringRef.current ? 1.25 : 0.72;
        ringRef.current.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0) scale(${s})`;
      }
    });
  };

  return (
    <div
      ref={outerRef}
      className="relative mt-4 sm:mt-5"
      style={{ height: `calc(100svh + ${Math.round(entry + layout.distance + hold)}px)` }}
    >
      <div
        ref={viewportRef}
        onPointerEnter={() => {
          if (viewportRef.current) vpRectRef.current = viewportRef.current.getBoundingClientRect();
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          vpRectRef.current = null;
          setHovering(false);
          if (ringRef.current) {
            ringRef.current.style.transform = "translate3d(-120px, -120px, 0) scale(0.72)";
          }
        }}
        className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-x-clip rounded-2xl sm:rounded-3xl pt-24 pb-5 sm:pb-6"
      >
        <div
          ref={trackRef}
          className={`relative flex w-max items-stretch gap-5 xl:gap-8 px-[4vw] will-change-transform ${
            layout.distance > 0 ? "self-start" : "self-center"
          }`}
          style={{ perspective: 1500 }}
        >
          {items.map((item, i) => (
            <div
              key={item.id || i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              style={{
                transformOrigin: items.length === 2 ? (i === 0 ? "right center" : "left center") : "left center",
              }}
              onPointerEnter={() => setHovering(true)}
              onPointerLeave={() => setHovering(false)}
              className="w-[min(450px,42vw)] min-w-[330px] shrink-0 will-change-transform"
            >
              <Exhibit item={item} index={i} compact />
            </div>
          ))}
        </div>

        {/* Bottom stage progress bar + active count */}
        <div className="relative mx-[4vw] mt-5 sm:mt-6 flex items-center gap-4">
          <span
            ref={counterRef}
            className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-foreground/85 tabular-nums"
          >
            01 / {String(items.length).padStart(2, "0")}
          </span>
          <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-border">
            <div
              ref={barRef}
              className="absolute inset-0 origin-left will-change-transform"
              style={{
                transform: "scale3d(0.04, 1, 1)",
                background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT_2})`,
              }}
            />
          </div>
          <span
            ref={hintRef}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground transition-opacity duration-200"
          >
            Scroll <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>

        {/* Minimal accent ring cursor */}
        <div
          ref={ringRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 h-14 w-14 -ml-7 -mt-7 rounded-full border-2 transition-[opacity,border-color] duration-200"
          style={{
            borderColor: ACCENT,
            opacity: hovering ? 0.85 : 0.38,
            transform: "translate3d(-120px, -120px, 0) scale(0.72)",
          }}
        />
      </div>
    </div>
  );
}

/* ───────── Mobile / tablet: silky sticky stacking cards with subtle depth scale ───────── */

function MobileStack({ items }: { items: ProjectItem[] }) {
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const n = items.length;
      for (let i = 0; i < n - 1; i++) {
        const cur = cardRefs.current[i];
        const next = cardRefs.current[i + 1];
        if (!cur || !next) continue;
        const curRect = cur.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlap = clamp01((curRect.bottom - nextRect.top) / Math.max(120, curRect.height));
        const sc = 1 - overlap * 0.045;
        const op = 1 - overlap * 0.22;
        cur.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
        cur.style.opacity = op.toFixed(3);
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    // Only measure overlap when the user actually scrolls — zero forced layout on mount
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  return (
    <div className="relative mt-4 sm:mt-5 [--stack-step:1.9rem] [--stack-top:5rem]">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        const total = items.length;
        const top = `calc(var(--stack-top) + min(${i} * var(--stack-step), ${i} * (17svh / ${Math.max(total - 1, 1)})))`;
        return (
          <div
            key={item.id || i}
            className={`sticky ${isLast ? "" : "mb-[6vh]"}`}
            style={{ top, zIndex: i + 1 }}
          >
            <div
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="origin-top will-change-transform"
            >
              <Exhibit item={item} index={i} />
            </div>
          </div>
        );
      })}
      <div aria-hidden="true" className="h-[4vh]" />
    </div>
  );
}

/* ───────── Exhibit card (zero shadow/blur, crisp hover sweep + animated wireframes) ───────── */

function Exhibit({
  item,
  index,
  compact = false,
}: {
  item: ProjectItem;
  index: number;
  compact?: boolean;
}) {
  const number = String(index + 1).padStart(2, "0");
  const visual =
    item.visual && item.visual !== "auto" ? item.visual : VISUALS[index % VISUALS.length];

  return (
    <article
      className={`group/ex relative flex h-full flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card text-card-foreground transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hover:-translate-y-1 hover:border-[var(--accent)] ${
        compact ? "p-4 xl:p-5 2xl:p-6" : "p-4 sm:p-6"
      }`}
      style={{ "--accent": ACCENT } as React.CSSProperties}
    >
      {/* Top gradient sweep bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ex:scale-x-100"
        style={{ background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT_2})` }}
      />

      {/* Crisp subtle hover tint (no blur, no shadow) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[var(--accent)] opacity-0 transition-opacity duration-300 group-hover/ex:opacity-[0.04]"
      />

      <header className="relative z-10 flex items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
        <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 text-muted-foreground">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover/ex:scale-125"
            style={{ background: ACCENT }}
            aria-hidden="true"
          />
          Exhibit {number}
        </span>
        <span className="min-w-0 truncate text-right text-foreground/85">{item.subtitle}</span>
      </header>

      <div
        className={`relative z-10 mt-3 overflow-hidden rounded-xl border border-border bg-secondary/45 transition-colors duration-300 group-hover/ex:border-foreground/20 ${
          compact
            ? "aspect-[16/8.5] max-h-[24svh] w-full 2xl:aspect-[16/9] 2xl:max-h-[28svh]"
            : "aspect-[16/10]"
        }`}
      >
        <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ex:scale-[1.035]">
          <Wireframe kind={visual} title={item.title} />
        </div>
      </div>

      <h3
        className={`relative z-10 mt-4 font-[family-name:var(--font-display)] leading-[1.05] tracking-tight [text-wrap:balance] transition-colors duration-200 group-hover/ex:text-[var(--accent)] ${
          compact ? "text-[1.6rem] xl:text-[1.8rem]" : "text-2xl sm:text-[1.75rem]"
        }`}
      >
        {item.title}
      </h3>

      {item.description && (
        <p
          className={`relative z-10 mt-2 whitespace-pre-line text-[13px] sm:text-sm leading-relaxed text-muted-foreground ${
            compact ? "line-clamp-3 2xl:line-clamp-4" : "line-clamp-3 sm:line-clamp-4"
          }`}
        >
          {item.description}
        </p>
      )}

      {item.tech.length > 0 && (
        <ul className="relative z-10 mt-3.5 flex flex-wrap gap-1.5">
          {item.tech.map((t) => (
            <li
              key={t}
              className="rounded-md border border-border bg-secondary/50 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors duration-200 group-hover/ex:border-foreground/25"
            >
              {t}
            </li>
          ))}
        </ul>
      )}

      <div className="relative z-10 mt-auto pt-4">
        {(item.liveUrl || item.githubUrl) && (
          <div className="mb-3.5 flex gap-2">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group/btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                Live site
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
            {item.githubUrl && (
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-secondary/40 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 hover:bg-secondary active:scale-95"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                Code
              </a>
            )}
          </div>
        )}
        {item.role && (
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            <span className="text-muted-foreground">Role</span>
            <span className="truncate text-right">{item.role}</span>
          </div>
        )}
      </div>
    </article>
  );
}

/* ───────── GPU-composited Wireframe illustrations ───────── */

const line = "h-[3px] rounded-full bg-foreground/15";
const panel = "rounded-lg border border-foreground/[0.08] bg-card";
const muted = (pct: number) => `color-mix(in oklab, var(--foreground) ${pct}%, transparent)`;

function Logo({ title }: { title: string }) {
  return (
    <span
      className="grid h-[15px] w-[15px] shrink-0 place-items-center rounded-[4px] text-[8px] font-bold leading-none text-white"
      style={{ background: ACCENT }}
    >
      {title.trim().charAt(0).toUpperCase() || "•"}
    </span>
  );
}

function AppTitle({ title }: { title: string }) {
  return (
    <span className="truncate font-[family-name:var(--font-display)] text-[9px] leading-none tracking-tight text-foreground/85">
      {title}
    </span>
  );
}

function Wireframe({ kind, title }: { kind: Exclude<ProjectVisual, "auto">; title: string }) {
  if (kind === "dashboard") {
    const bars = [40, 62, 90, 54, 74];
    return (
      <div className="flex h-full gap-[3.5%] p-[4.5%]">
        <div className={`${panel} flex w-[22%] flex-col p-[7%]`}>
          <Logo title={title} />
          <div className="mt-[22%] flex flex-col gap-[12px]">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span
                  className="h-[5px] w-[5px] shrink-0 rounded-full"
                  style={{ background: i === 1 ? ACCENT : muted(18) }}
                />
                <span
                  className="h-[3px] flex-1 rounded-full"
                  style={{ background: i === 1 ? ACCENT : muted(14) }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-[4%]">
          <div className={`${panel} flex h-[15%] items-center justify-between gap-2 px-[4%]`}>
            <AppTitle title={title} />
            <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-foreground/15" />
          </div>

          <div className="flex h-[22%] gap-[4%]">
            {[ACCENT_2, ACCENT].map((c, i) => (
              <div key={i} className={`${panel} flex flex-1 flex-col justify-center gap-[12%] px-[7%]`}>
                <span className={`${line} w-2/5`} />
                <div className="flex items-end justify-between gap-2">
                  <span className="h-[6px] w-1/2 rounded-full bg-foreground/55" />
                  <svg viewBox="0 0 40 14" className="h-[12px] w-[34%]" aria-hidden="true">
                    <polyline
                      points={i === 0 ? "0,12 10,8 20,10 30,4 40,2" : "0,10 10,11 20,6 30,7 40,1"}
                      fill="none"
                      stroke={c}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>

          <div className={`${panel} relative flex flex-1 items-end justify-center gap-[6%] px-[9%] pb-[7%] pt-[10%]`}>
            {[25, 50, 75].map((t) => (
              <span
                key={t}
                aria-hidden="true"
                className="absolute inset-x-[6%] border-t border-dashed border-foreground/10"
                style={{ top: `${t}%` }}
              />
            ))}
            {bars.map((h, i) => (
              <div
                key={i}
                className="relative w-[11%] origin-bottom transition-transform duration-300 group-hover/ex:scale-y-[0.82] even:group-hover/ex:scale-y-[1.08]"
                style={{ height: `${h}%` }}
              >
                <div
                  className="h-full w-full origin-bottom rounded-t-[3px] animate-wire-bar"
                  style={{
                    background: i === 2 ? ACCENT : ACCENT_2,
                    animationDelay: `${i * 0.22}s`,
                  }}
                />
                {i === 2 && (
                  <span className="absolute -top-[9px] left-1/2 flex h-[8px] w-[8px] -translate-x-1/2">
                    <span
                      className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                      style={{ background: ACCENT }}
                    />
                    <span
                      className="relative inline-flex h-[8px] w-[8px] rounded-full border-2 border-card"
                      style={{ background: ACCENT }}
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "modules") {
    const tiles = [ACCENT, ACCENT_2, "#10b981", "#f59e0b"];
    return (
      <div className="flex h-full flex-col gap-[5%] p-[4.5%]">
        <div className={`${panel} flex h-[16%] items-center gap-2 px-[3%]`}>
          <Logo title={title} />
          <AppTitle title={title} />
          <span className="ml-auto h-[9px] w-[26%] shrink-0 rounded-full bg-foreground/[0.07]" />
        </div>
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-[5%]">
          {tiles.map((c, i) => (
            <div key={i} className={`${panel} flex items-center gap-[7%] px-[7%]`}>
              <span
                className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md transition-transform duration-300 group-hover/ex:scale-110"
                style={{ background: `color-mix(in oklab, ${c} 16%, transparent)` }}
              >
                <span className="h-[8px] w-[8px] rounded-[2px]" style={{ background: c }} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <span className="h-[4px] w-3/5 rounded-full bg-foreground/45" />
                {i === 1 ? (
                  <span className="h-[4px] w-full overflow-hidden rounded-full bg-foreground/10">
                    <span
                      className="block h-full w-full origin-left rounded-full animate-wire-progress"
                      style={{ background: c }}
                    />
                  </span>
                ) : (
                  <span className={`${line} w-full`} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "mobile") {
    return (
      <div className="relative flex h-full items-center justify-center py-[4%]">
        <div className="h-full w-[34%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ex:-translate-y-1.5 group-hover/ex:rotate-[-3deg]">
          <div className="flex h-full w-full flex-col gap-[5%] rounded-[14px] border-[3px] border-foreground/15 bg-card p-[7%]">
            <span className="mx-auto h-[3px] w-1/4 shrink-0 rounded-full bg-foreground/25" />
            <div className="flex items-center gap-1.5">
              <Logo title={title} />
              <AppTitle title={title} />
            </div>
            <div
              className="h-[24%] shrink-0 rounded-md"
              style={{
                background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_2})`,
                opacity: 0.9,
              }}
            />
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="h-[12px] w-[12px] shrink-0 rounded-full bg-foreground/[0.12]" />
                <div className="flex flex-1 flex-col gap-[4px]">
                  <span className="h-[3px] w-3/4 rounded-full bg-foreground/35" />
                  <span className={`${line} w-1/2`} />
                </div>
              </div>
            ))}
            <div className="mt-auto flex items-center justify-around border-t border-foreground/10 pt-[6%]">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-[5px] w-[5px] rounded-full"
                  style={{ background: i === 0 ? ACCENT : muted(20) }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={`${panel} absolute right-[7%] top-[20%] flex w-[80px] items-center gap-1.5 px-2 py-1.5 animate-float-subtle`}>
          <span className="h-[8px] w-[8px] shrink-0 rounded-full" style={{ background: ACCENT }} />
          <span className="flex flex-1 flex-col gap-[3px]">
            <span className="h-[3px] w-full rounded-full bg-foreground/35" />
            <span className="h-[3px] w-2/3 rounded-full bg-foreground/15" />
          </span>
        </div>

        <div
          className={`${panel} absolute bottom-[20%] left-[7%] flex items-center gap-1.5 px-2 py-1.5 animate-float-subtle`}
          style={{ animationDelay: "0.8s" }}
        >
          <span className="h-[3px] w-[30px] rounded-full" style={{ background: ACCENT_2 }} />
          <span className="h-[8px] w-[8px] rounded-full bg-foreground/15" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full p-[4.5%]">
      <div className={`${panel} flex flex-1 flex-col overflow-hidden`}>
        <div className="flex items-center gap-1.5 border-b border-foreground/[0.07] px-[4%] py-[3%]">
          <Logo title={title} />
          <AppTitle title={title} />
          <div className="ml-auto flex shrink-0 items-center gap-[6px]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[3px] w-[12px] rounded-full bg-foreground/15" />
            ))}
            <span className="ml-1 h-[9px] w-[24px] rounded-full" style={{ background: ACCENT }} />
          </div>
        </div>

        <div className="flex flex-1 items-center gap-[5%] px-[6%]">
          <div className="flex flex-1 flex-col gap-[7px]">
            <div className="h-[7px] w-[90%] rounded-full bg-foreground/60" />
            <div className="h-[7px] w-[65%] rounded-full bg-foreground/60" />
            <div className={`${line} mt-1 w-[80%]`} />
            <div className="mt-1.5 flex gap-1.5">
              <div
                className="h-[11px] w-[40px] rounded-full transition-transform duration-300 group-hover/ex:translate-x-1"
                style={{ background: ACCENT }}
              />
              <div className="h-[11px] w-[34px] rounded-full border border-foreground/20" />
            </div>
          </div>
          <div
            className="relative aspect-square w-[36%] overflow-hidden rounded-lg flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, color-mix(in oklab, ${ACCENT} 22%, transparent), color-mix(in oklab, ${ACCENT_2} 22%, transparent))`,
            }}
          >
            <span
              className="h-6 w-6 rounded-full animate-float-subtle"
              style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_2})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
