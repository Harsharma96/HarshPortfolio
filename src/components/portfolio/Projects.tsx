"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Card, Reveal, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import type { ProjectItem, ProjectVisual } from "@/data/portfolioDefaults";

// Native wheel scrolling moves in steps; a light spring makes scroll-linked motion glide
const SMOOTH = { stiffness: 110, damping: 26, mass: 0.4, restDelta: 0.0005 };
const EASE = [0.22, 1, 0.36, 1] as const;
const ACCENT = "#f43f6e";
const ACCENT_2 = "#5b6cff";
const VISUALS: Exclude<ProjectVisual, "auto">[] = ["dashboard", "modules", "mobile", "landing"];

// Faint blueprint grid behind the exhibits
const GRID_BG = {
  backgroundImage:
    "linear-gradient(color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--foreground) 6%, transparent) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
};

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
  const items = project.items;
  const reduceMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktop();

  return (
    <section id="work" className="mt-4 sm:mt-5 scroll-mt-28">
      <Reveal>
        <Card className="p-4 sm:p-8 xl:p-12 rounded-2xl sm:rounded-3xl">
          <SectionHeading
            kicker={project.kicker}
            aside={
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {String(items.length).padStart(2, "0")}{" "}
                {items.length === 1 ? "Exhibit" : "Exhibits"}
              </p>
            }
          >
            {project.heading}
          </SectionHeading>
        </Card>
      </Reveal>

      {items.length > 0 &&
        (reduceMotion ? (
          <div className="mt-4 sm:mt-5 space-y-4 sm:space-y-6">
            {items.map((item, i) => (
              <Exhibit key={item.id} item={item} index={i} />
            ))}
          </div>
        ) : isDesktop ? (
          <ExhibitTrack items={items} />
        ) : (
          <MobileStack items={items} />
        ))}
    </section>
  );
}

/* ───────── Desktop: pinned stage — exhibits fly in one by one, then the row pans if it is wider than the screen ───────── */

// Scroll distance (in viewport heights) spent bringing in each card
const ENTRY_PER_CARD = 0.38;

function ExhibitTrack({ items }: { items: ProjectItem[] }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const [hovering, setHovering] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      if (!trackRef.current || !viewportRef.current) return;
      const vp = viewportRef.current;
      setDistance(Math.max(0, trackRef.current.scrollWidth - vp.clientWidth));
      setSize({ w: vp.clientWidth, h: vp.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, [items.length]);

  const entry = items.length * ENTRY_PER_CARD * size.h;
  const total = Math.max(1, entry + distance);
  const entryEnd = entry / total;

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, SMOOTH);
  // Pan only after every card has landed (and only when the row overflows)
  const x = useTransform(smooth, distance > 0 ? [entryEnd, 1] : [0, 1], [0, -distance]);
  const bar = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const hintOpacity = useTransform(smooth, [0, 0.05], [1, 0]);

  // Ring cursor that trails the pointer inside the section
  const cx = useMotionValue(-100);
  const cy = useMotionValue(-100);
  const ringX = useSpring(cx, { stiffness: 300, damping: 30, mass: 0.5 });
  const ringY = useSpring(cy, { stiffness: 300, damping: 30, mass: 0.5 });

  return (
    // Height = one screen + entry scroll + horizontal pan distance
    <div
      ref={outerRef}
      className="relative mt-4 sm:mt-5"
      style={{ height: `calc(100svh + ${entry + distance}px)` }}
    >
      <div
        ref={viewportRef}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !viewportRef.current) return;
          const r = viewportRef.current.getBoundingClientRect();
          cx.set(e.clientX - r.left);
          cy.set(e.clientY - r.top);
        }}
        onPointerLeave={() => {
          cx.set(-100);
          cy.set(-100);
        }}
        className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden rounded-2xl sm:rounded-3xl pt-20 pb-6"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0" style={GRID_BG} />

        <motion.div
          ref={trackRef}
          className={`relative flex w-max items-stretch gap-5 xl:gap-7 px-[4vw] will-change-transform ${
            distance > 0 ? "self-start" : "self-center"
          }`}
          style={{ x, perspective: 1600 }}
        >
          {items.map((item, i) => (
            <FlyInCard
              key={item.id}
              item={item}
              index={i}
              progress={smooth}
              // Each card's flight overlaps the next one for a fluid cascade
              range={[
                (i * ENTRY_PER_CARD * size.h * 0.8) / total,
                ((i + 1.25) * ENTRY_PER_CARD * size.h) / total,
              ]}
              travel={size.w * 0.6}
              onHover={setHovering}
            />
          ))}
        </motion.div>

        <div className="relative mx-[4vw] mt-6 flex items-center gap-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
            Exhibits
          </span>
          <div className="relative h-px flex-1 overflow-hidden bg-border">
            <motion.div
              className="absolute inset-y-0 left-0"
              style={{ width: bar, background: ACCENT }}
            />
          </div>
          <motion.span
            style={{ opacity: hintOpacity }}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground"
          >
            Scroll <ArrowRight className="h-3 w-3" />
          </motion.span>
        </div>

        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-20 h-16 w-16 -ml-8 -mt-8 rounded-full border-2"
          style={{ x: ringX, y: ringY, borderColor: ACCENT }}
          animate={{ scale: hovering ? 1.25 : 0.7, opacity: hovering ? 0.9 : 0.45 }}
          transition={{ duration: 0.35, ease: EASE }}
        />
      </div>
    </div>
  );
}

function FlyInCard({
  item,
  index,
  progress,
  range,
  travel,
  onHover,
}: {
  item: ProjectItem;
  index: number;
  progress: MotionValue<number>;
  range: [number, number];
  travel: number;
  onHover: (v: boolean) => void;
}) {
  // 0 → waiting off-stage on the right, 1 → settled in its slot
  const t = useTransform(progress, range, [0, 1], { clamp: true });
  const x = useTransform(t, [0, 1], [travel, 0]);
  const y = useTransform(t, [0, 1], [90, 0]);
  const rotateY = useTransform(t, [0, 1], [-38, 0]);
  const rotateZ = useTransform(t, [0, 1], [6, 0]);
  const scale = useTransform(t, [0, 1], [0.82, 1]);
  const opacity = useTransform(t, [0, 0.35], [0, 1]);

  return (
    <motion.div
      style={{ x, y, rotateY, rotateZ, scale, opacity, transformOrigin: "left center" }}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className="w-[min(420px,38vw)] min-w-[330px] shrink-0 will-change-transform"
    >
      <Exhibit item={item} index={index} />
    </motion.div>
  );
}

/* ───────── Mobile / tablet: cards stick and stack on top of each other while scrolling ───────── */

function MobileStack({ items }: { items: ProjectItem[] }) {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, SMOOTH);

  return (
    // --stack-step ≈ height of a card's "EXHIBIT 0X" header row, which stays visible once covered
    <div
      ref={stackRef}
      className="relative mt-4 sm:mt-5 [--stack-step:2.6rem] [--stack-top:5.25rem]"
    >
      {items.map((item, i) => (
        <StackCard key={item.id} item={item} index={i} total={items.length} progress={progress} />
      ))}
      {/* Keeps the finished stack pinned briefly before the next section */}
      <div aria-hidden className="h-[10vh]" />
    </div>
  );
}

function StackCard({
  item,
  index,
  total,
  progress,
}: {
  item: ProjectItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const isLast = index === total - 1;
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.04]);
  const dim = useTransform(
    progress,
    [(index + 0.4) / total, (index + 1) / total],
    [0, isLast ? 0 : 0.35],
  );
  // Header strips stack under each other; spacing compresses when there are many projects
  const top = `calc(var(--stack-top) + min(${index} * var(--stack-step), ${index} * (26svh / ${Math.max(total - 1, 1)})))`;

  return (
    <div className={`sticky ${isLast ? "" : "mb-[12vh]"}`} style={{ top, zIndex: index + 1 }}>
      <motion.div
        style={{ scale, transformOrigin: "top center" }}
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative will-change-transform"
      >
        <Exhibit item={item} index={index} />
        {/* Darkens the card as the next one slides over it */}
        <motion.div
          aria-hidden
          style={{ opacity: dim }}
          className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl bg-black"
        />
      </motion.div>
    </div>
  );
}

/* ───────── Exhibit card ───────── */

function Exhibit({ item, index }: { item: ProjectItem; index: number }) {
  const number = String(index + 1).padStart(2, "0");
  const visual =
    item.visual && item.visual !== "auto" ? item.visual : VISUALS[index % VISUALS.length];

  return (
    <article
      className="group/ex relative flex h-full flex-col rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 text-card-foreground shadow-[var(--shadow-card)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)]"
      style={{ "--accent": ACCENT } as React.CSSProperties}
    >
      {/* Accent outline + wash on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-[var(--accent)] opacity-0 transition-opacity duration-500 group-hover/ex:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[var(--accent)] opacity-0 transition-opacity duration-500 group-hover/ex:opacity-[0.04]"
      />

      <header className="flex items-center justify-between gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
        <span className="text-muted-foreground">Exhibit {number}</span>
        <span className="truncate text-right">{item.subtitle}</span>
      </header>

      <div className="mt-3 sm:mt-4 aspect-[16/10] overflow-hidden rounded-xl border border-border bg-secondary/50">
        <Wireframe kind={visual} title={item.title} />
      </div>

      <h3 className="mt-4 sm:mt-5 font-[family-name:var(--font-display)] text-2xl sm:text-[1.75rem] leading-[1.05] tracking-tight [text-wrap:balance]">
        {item.title}
      </h3>
      {item.description && (
        <p className="mt-2.5 line-clamp-3 sm:line-clamp-5 text-[13px] sm:text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
      )}

      {item.tech.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {item.tech.map((t) => (
            <li
              key={t}
              className="border border-border px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors duration-300 group-hover/ex:border-foreground/25"
            >
              {t}
            </li>
          ))}
        </ul>
      )}

      {/* Footer pinned to the bottom so every card lines up */}
      <div className="mt-auto pt-5">
        {(item.liveUrl || item.githubUrl) && (
          <div className="mb-4 flex gap-2">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group/btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5"
              >
                Live site
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </a>
            )}
            {item.githubUrl && (
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors duration-300 hover:bg-secondary"
              >
                <Github className="h-3.5 w-3.5" aria-hidden />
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

/* ───────── Wireframe illustrations (draw in when visible, gently alive, react on hover) ───────── */

const line = "h-[3px] rounded-full bg-foreground/15";
// White panels on the tinted backdrop give the mockups depth
const panel =
  "rounded-lg border border-foreground/[0.07] bg-card shadow-[0_1px_3px_rgba(0,0,0,0.06)]";

function Draw({
  children,
  className = "",
  delay = 0,
  axis = "x",
  style,
}: {
  children?: React.ReactNode;
  className?: string;
  delay?: number;
  axis?: "x" | "y";
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      initial={axis === "x" ? { scaleX: 0, opacity: 0 } : { scaleY: 0, opacity: 0 }}
      whileInView={axis === "x" ? { scaleX: 1, opacity: 1 } : { scaleY: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={`${axis === "x" ? "origin-left" : "origin-bottom"} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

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
    <span className="truncate font-[family-name:var(--font-display)] text-[9px] leading-none tracking-tight text-foreground/80">
      {title}
    </span>
  );
}

const muted = (pct: number) => `color-mix(in oklab, var(--foreground) ${pct}%, transparent)`;

function Wireframe({ kind, title }: { kind: Exclude<ProjectVisual, "auto">; title: string }) {
  const reduceMotion = useReducedMotion() ?? false;
  // Slow idle loop; disabled for reduced motion
  const loop = (values: Record<string, (number | string)[]>, duration: number, delay = 0) =>
    reduceMotion
      ? {}
      : {
          animate: values,
          transition: { duration, delay, repeat: Infinity, ease: "easeInOut" as const },
        };

  if (kind === "dashboard") {
    const bars = [40, 62, 90, 54, 74];
    return (
      <div className="flex h-full gap-[3.5%] p-[4.5%]">
        <Draw className={`${panel} flex w-[22%] flex-col p-[7%]`}>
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
        </Draw>

        <div className="flex min-w-0 flex-1 flex-col gap-[4%]">
          <Draw
            delay={0.08}
            className={`${panel} flex h-[15%] items-center justify-between gap-2 px-[4%]`}
          >
            <AppTitle title={title} />
            <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-foreground/15" />
          </Draw>

          <div className="flex h-[22%] gap-[4%]">
            {[ACCENT_2, ACCENT].map((c, i) => (
              <Draw
                key={i}
                delay={0.14 + i * 0.06}
                className={`${panel} flex flex-1 flex-col justify-center gap-[12%] px-[7%]`}
              >
                <span className={`${line} w-2/5`} />
                <div className="flex items-end justify-between gap-2">
                  <span className="h-[6px] w-1/2 rounded-full bg-foreground/55" />
                  <svg viewBox="0 0 40 14" className="h-[12px] w-[34%]" aria-hidden>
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
              </Draw>
            ))}
          </div>

          <Draw
            delay={0.22}
            className={`${panel} relative flex flex-1 items-end justify-center gap-[6%] px-[9%] pb-[7%] pt-[10%]`}
          >
            {[25, 50, 75].map((t) => (
              <span
                key={t}
                aria-hidden
                className="absolute inset-x-[6%] border-t border-dashed border-foreground/10"
                style={{ top: `${t}%` }}
              />
            ))}
            {bars.map((h, i) => (
              // Hover lives on the wrapper, idle breathing in the middle, draw-in on the inner bar
              <div
                key={i}
                className="relative w-[11%] origin-bottom transition-transform duration-500 group-hover/ex:scale-y-[0.82] even:group-hover/ex:scale-y-[1.08]"
                style={{ height: `${h}%` }}
              >
                <motion.div
                  className="h-full w-full origin-bottom"
                  {...loop({ scaleY: [1, 0.86, 1] }, 3 + i * 0.45, i * 0.2)}
                >
                  <Draw
                    axis="y"
                    delay={0.35 + i * 0.07}
                    className="h-full w-full rounded-t-[3px]"
                    style={{ background: i === 2 ? ACCENT : ACCENT_2 }}
                  />
                </motion.div>
                {i === 2 && (
                  <span className="absolute -top-[9px] left-1/2 flex h-[8px] w-[8px] -translate-x-1/2">
                    {!reduceMotion && (
                      <span
                        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                        style={{ background: ACCENT }}
                      />
                    )}
                    <span
                      className="relative inline-flex h-[8px] w-[8px] rounded-full border-2 border-card"
                      style={{ background: ACCENT }}
                    />
                  </span>
                )}
              </div>
            ))}
          </Draw>
        </div>
      </div>
    );
  }

  if (kind === "modules") {
    const tiles = [ACCENT, ACCENT_2, "#10b981", "#f59e0b"];
    return (
      <div className="flex h-full flex-col gap-[5%] p-[4.5%]">
        <Draw className={`${panel} flex h-[16%] items-center gap-2 px-[3%]`}>
          <Logo title={title} />
          <AppTitle title={title} />
          <span className="ml-auto h-[9px] w-[26%] shrink-0 rounded-full bg-foreground/[0.07]" />
        </Draw>
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-[5%]">
          {tiles.map((c, i) => (
            <Draw
              key={i}
              delay={0.1 + i * 0.08}
              className={`${panel} flex items-center gap-[7%] px-[7%]`}
            >
              <span
                className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md transition-transform duration-500 group-hover/ex:scale-110"
                style={{ background: `color-mix(in oklab, ${c} 16%, transparent)` }}
              >
                <span className="h-[8px] w-[8px] rounded-[2px]" style={{ background: c }} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                <span className="h-[4px] w-3/5 rounded-full bg-foreground/45" />
                {i === 1 ? (
                  <span className="h-[4px] w-full overflow-hidden rounded-full bg-foreground/10">
                    <motion.span
                      className="block h-full w-[65%] rounded-full"
                      style={{ background: c }}
                      {...loop({ width: ["25%", "85%", "25%"] }, 4.5)}
                    />
                  </span>
                ) : (
                  <span className={`${line} w-full`} />
                )}
              </div>
            </Draw>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "mobile") {
    return (
      <div className="relative flex h-full items-center justify-center py-[4%]">
        <div className="h-full w-[32%] transition-transform duration-500 group-hover/ex:-translate-y-1 group-hover/ex:rotate-[-2deg]">
          <Draw
            axis="y"
            className="flex h-full w-full flex-col gap-[5%] rounded-[14px] border-[3px] border-foreground/15 bg-card p-[7%] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.2)]"
          >
            <span className="mx-auto h-[3px] w-1/4 shrink-0 rounded-full bg-foreground/25" />
            <div className="flex items-center gap-1.5">
              <Logo title={title} />
              <AppTitle title={title} />
            </div>
            <Draw
              delay={0.2}
              className="h-[24%] shrink-0 rounded-md"
              style={{
                background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_2})`,
                opacity: 0.85,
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
          </Draw>
        </div>

        {/* Floating notification chips */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
          className="absolute right-[8%] top-[22%]"
        >
          <motion.div
            {...loop({ y: [0, -4, 0] }, 3.2)}
            className={`${panel} flex w-[78px] items-center gap-1.5 px-2 py-1.5`}
          >
            <span
              className="h-[8px] w-[8px] shrink-0 rounded-full"
              style={{ background: ACCENT }}
            />
            <span className="flex flex-1 flex-col gap-[3px]">
              <span className="h-[3px] w-full rounded-full bg-foreground/35" />
              <span className="h-[3px] w-2/3 rounded-full bg-foreground/15" />
            </span>
          </motion.div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
          className="absolute bottom-[22%] left-[9%]"
        >
          <motion.div
            {...loop({ y: [0, 4, 0] }, 3.6, 0.4)}
            className={`${panel} flex items-center gap-1.5 px-2 py-1.5`}
          >
            <span className="h-[3px] w-[30px] rounded-full" style={{ background: ACCENT_2 }} />
            <span className="h-[8px] w-[8px] rounded-full bg-foreground/15" />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // landing
  return (
    <div className="flex h-full p-[4.5%]">
      <Draw className={`${panel} flex flex-1 flex-col overflow-hidden`}>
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
            <Draw delay={0.15} className="h-[7px] w-[90%] rounded-full bg-foreground/60" />
            <Draw delay={0.22} className="h-[7px] w-[65%] rounded-full bg-foreground/60" />
            <Draw delay={0.3} className={`${line} mt-1 w-[80%]`} />
            <div className="mt-1.5 flex gap-1.5">
              <div className="transition-transform duration-500 group-hover/ex:translate-x-1">
                <Draw
                  delay={0.38}
                  className="h-[11px] w-[40px] rounded-full"
                  style={{ background: ACCENT }}
                />
              </div>
              <Draw
                delay={0.44}
                className="h-[11px] w-[34px] rounded-full border border-foreground/20"
              />
            </div>
          </div>
          <Draw
            delay={0.25}
            className="relative aspect-square w-[36%] overflow-hidden rounded-lg"
            style={{
              background: `linear-gradient(135deg, color-mix(in oklab, ${ACCENT} 22%, transparent), color-mix(in oklab, ${ACCENT_2} 22%, transparent))`,
            }}
          >
            <motion.span
              {...loop({ scale: [1, 1.12, 1] }, 4)}
              className="absolute inset-[27%] rounded-full"
              style={{
                background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_2})`,
                opacity: 0.75,
              }}
            />
          </Draw>
        </div>

        <div className="grid grid-cols-3 gap-[4%] px-[6%] pb-[5%]">
          {[0, 1, 2].map((i) => (
            <Draw
              key={i}
              delay={0.45 + i * 0.07}
              className="flex h-[18px] items-center gap-1 rounded-md bg-foreground/[0.05] px-1.5"
            >
              <span
                className="h-[5px] w-[5px] shrink-0 rounded-full"
                style={{ background: i === 1 ? ACCENT : ACCENT_2 }}
              />
              <span className="h-[3px] flex-1 rounded-full bg-foreground/15" />
            </Draw>
          ))}
        </div>
      </Draw>
    </div>
  );
}
