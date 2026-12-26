"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { Card, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import type { ProjectItem, ProjectVisual } from "@/data/portfolioDefaults";

const ACCENT = "var(--accent-a)";
const ACCENT_2 = "var(--accent-b)";
const VISUALS: Exclude<ProjectVisual, "auto">[] = ["dashboard", "modules", "mobile", "landing"];

export function Projects() {
  const { data } = usePortfolio();
  const { project } = data;
  const items = project.items || [];

  const gridCols =
    items.length === 1
      ? "grid-cols-1 max-w-2xl mx-auto"
      : items.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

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

      {items.length > 0 && (
        <div
          data-gsap="projects-grid"
          className={`mt-4 sm:mt-5 grid gap-4 sm:gap-5 items-stretch [perspective:1400px] ${gridCols}`}
        >
          {items.map((item, i) => (
            <div
              key={item.id || i}
              data-gsap="exhibit-card"
              className="h-full [transform-style:preserve-3d]"
            >
              <Exhibit item={item} index={i} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ───────── Exhibit card (3D mouse tilt + accent spotlight, zero shadow/blur) ───────── */

function Exhibit({ item, index }: { item: ProjectItem; index: number }) {
  const number = String(index + 1).padStart(2, "0");
  const visual =
    item.visual && item.visual !== "auto" ? item.visual : VISUALS[index % VISUALS.length];

  const cardRef = useRef<HTMLElement | null>(null);
  const spotRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rx = (0.5 - py) * 7;
      const ry = (px - 0.5) * 9;
      el.style.transition = "transform 120ms ease-out, border-color 220ms ease";
      el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      if (spotRef.current) {
        spotRef.current.style.background = `radial-gradient(420px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, color-mix(in oklab, var(--accent-a) 13%, transparent), transparent 62%)`;
      }
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    if (!el) return;
    el.style.transition = "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease";
    el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group/ex relative flex h-full flex-col overflow-hidden rounded-[24px] sm:rounded-[30px] border border-border bg-card p-5 sm:p-7 xl:p-8 text-card-foreground hover:border-[var(--accent)]"
      style={{ "--accent": ACCENT, willChange: "transform" } as React.CSSProperties}
    >
      {/* Top accent sweep bar on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ex:scale-x-100"
        style={{ background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT_2})` }}
      />

      {/* Mouse-following soft accent tint (zero blur filter, zero shadow) */}
      <span
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/ex:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at 50% 0%, color-mix(in oklab, var(--accent-a) 11%, transparent), transparent 62%)",
        }}
      />

      <header className="relative z-10 flex items-center justify-between gap-3 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em]">
        <span className="inline-flex items-center gap-2 text-muted-foreground">
          <span
            className="h-1.5 w-1.5 rounded-full transition-transform duration-300 group-hover/ex:scale-125"
            style={{ background: ACCENT }}
            aria-hidden="true"
          />
          Exhibit {number}
        </span>
        <span className="truncate text-right text-foreground/85">{item.subtitle}</span>
      </header>

      <div
        data-gsap="exhibit-wire"
        className="relative z-10 mt-4 sm:mt-5 aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-secondary/45 transition-colors duration-300 group-hover/ex:border-foreground/20"
      >
        <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ex:scale-[1.035]">
          <Wireframe kind={visual} title={item.title} />
        </div>
      </div>

      <div data-gsap="exhibit-body" className="relative z-10">
        <h3 className="mt-5 sm:mt-6 font-[family-name:var(--font-display)] text-2xl sm:text-[2rem] leading-[1.05] tracking-tight [text-wrap:balance] transition-colors duration-200 group-hover/ex:text-[var(--accent)]">
          {item.title}
        </h3>

        {item.description && (
          <p className="mt-2.5 line-clamp-4 sm:line-clamp-5 whitespace-pre-line text-[13px] sm:text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>

      {item.tech.length > 0 && (
        <ul data-gsap="exhibit-tech" className="relative z-10 mt-4 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
          {item.tech.map((t) => (
            <li
              key={t}
              className="rounded-lg border border-border bg-secondary/50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors duration-200 group-hover/ex:border-foreground/25"
            >
              {t}
            </li>
          ))}
        </ul>
      )}

      <div data-gsap="exhibit-actions" className="relative z-10 mt-auto pt-6">
        {(item.liveUrl || item.githubUrl) && (
          <div className="mb-4 flex gap-2.5">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group/btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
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
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-secondary/40 px-4 py-2.5 sm:py-3 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 hover:bg-secondary active:scale-95"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                Code
              </a>
            )}
          </div>
        )}
        {item.role && (
          <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em]">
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
      className="grid h-[16px] w-[16px] shrink-0 place-items-center rounded-[4px] text-[8px] font-bold leading-none text-white"
      style={{ background: ACCENT }}
    >
      {title.trim().charAt(0).toUpperCase() || "•"}
    </span>
  );
}

function AppTitle({ title }: { title: string }) {
  return (
    <span className="truncate font-[family-name:var(--font-display)] text-[10px] leading-none tracking-tight text-foreground/85">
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
          <div className="flex h-full w-full flex-col gap-[5%] rounded-[16px] border-[3px] border-foreground/15 bg-card p-[7%]">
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

        <div className={`${panel} absolute right-[7%] top-[20%] flex w-[84px] items-center gap-1.5 px-2.5 py-1.5 animate-float-subtle`}>
          <span className="h-[8px] w-[8px] shrink-0 rounded-full" style={{ background: ACCENT }} />
          <span className="flex flex-1 flex-col gap-[3px]">
            <span className="h-[3px] w-full rounded-full bg-foreground/35" />
            <span className="h-[3px] w-2/3 rounded-full bg-foreground/15" />
          </span>
        </div>

        <div
          className={`${panel} absolute bottom-[20%] left-[7%] flex items-center gap-1.5 px-2.5 py-1.5 animate-float-subtle`}
          style={{ animationDelay: "0.8s" }}
        >
          <span className="h-[3px] w-[32px] rounded-full" style={{ background: ACCENT_2 }} />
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
                className="h-[11px] w-[42px] rounded-full transition-transform duration-300 group-hover/ex:translate-x-1"
                style={{ background: ACCENT }}
              />
              <div className="h-[11px] w-[34px] rounded-full border border-foreground/20" />
            </div>
          </div>
          <div
            className="relative aspect-square w-[36%] overflow-hidden rounded-xl flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, color-mix(in oklab, ${ACCENT} 22%, transparent), color-mix(in oklab, ${ACCENT_2} 22%, transparent))`,
            }}
          >
            <span
              className="h-7 w-7 rounded-full animate-float-subtle"
              style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_2})` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
