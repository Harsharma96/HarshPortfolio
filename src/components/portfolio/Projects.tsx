"use client";

import { useState, useRef } from "react";
import { ArrowRight, ChevronDown, Github, Globe } from "lucide-react";
import { Card, Reveal, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import type { ProjectItem } from "@/data/portfolioDefaults";

function ProjectCard({ item, index }: { item: ProjectItem; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  const primaryImage =
    item.images && item.images.length > 0 && item.images[0] !== "/foodeat.jpg"
      ? item.images[0]
      : "/foodeat.webp";
  const isFoodeatDefault = primaryImage === "/foodeat.webp";

  const applyTilt = (clientX: number, clientY: number) => {
    const rect = rectRef.current;
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg)`;
      }
      if (glareRef.current) {
        const gx = (50 + x * 70).toFixed(1);
        const gy = (50 + y * 70).toFixed(1);
        glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28) 0%, transparent 65%)`;
      }
    });
  };

  const resetTilt = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rectRef.current = null;
    if (cardRef.current) cardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  };

  return (
    <div className={index > 0 ? "mt-8 pt-8 border-t border-border/60" : ""}>
      <div className="mt-5 sm:mt-8 grid gap-5 lg:gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center">
        <div style={{ perspective: 1000 }} className="relative w-full">
          <div
            ref={cardRef}
            onMouseEnter={(e) => {
              rectRef.current = e.currentTarget.getBoundingClientRect();
            }}
            onMouseMove={(e) => applyTilt(e.clientX, e.clientY)}
            onMouseLeave={resetTilt}
            onTouchStart={(e) => {
              rectRef.current = e.currentTarget.getBoundingClientRect();
              if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
            }}
            onTouchEnd={resetTilt}
            className="group/img relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-secondary/80 h-[205px] xs:h-[235px] sm:h-[340px] lg:h-[420px] select-none shadow-md transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[var(--shadow-lift)]"
          >
            {isFoodeatDefault ? (
              <picture className="block h-full w-full">
                <source
                  type="image/webp"
                  srcSet="/foodeat-640.webp 640w, /foodeat-720.webp 720w, /foodeat.webp 1120w"
                  sizes="(max-width: 639px) 360px, (max-width: 1023px) 92vw, 680px"
                />
                <img
                  src="/foodeat-720.webp"
                  alt={`Preview of ${item.title} — ${item.subtitle}`}
                  width={720}
                  height={450}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top sm:object-center transition-transform duration-700 ease-out group-hover/img:scale-[1.04]"
                />
              </picture>
            ) : (
              <img
                src={primaryImage}
                alt={`Preview of ${item.title} — ${item.subtitle}`}
                width={720}
                height={450}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top sm:object-center transition-transform duration-700 ease-out group-hover/img:scale-[1.04]"
              />
            )}

            <div
              ref={glareRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-2xl sm:rounded-3xl opacity-0 transition-opacity duration-300 group-hover/img:opacity-100"
            />

            <div className="absolute left-3 top-3 sm:left-4 sm:top-4 z-20 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-white shadow-md">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Live Project
              </span>
            </div>

            <div className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl ring-1 ring-inset ring-black/10 dark:ring-white/10" aria-hidden="true" />
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl xl:text-5xl font-bold uppercase tracking-tight transition-transform duration-200 hover:translate-x-1">
            {item.title}
          </h3>
          <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs xl:text-sm font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-muted-foreground">
            {item.subtitle}
          </p>
          <p className="mt-2.5 sm:mt-4 text-xs sm:text-sm xl:text-base leading-relaxed text-muted-foreground">
            {item.description}
          </p>

          {item.tech.length > 0 && (
            <ul className="mt-3.5 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
              {item.tech.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-border bg-card px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors duration-200 hover:border-primary/40 hover:bg-primary hover:text-primary-foreground shadow-xs"
                >
                  {t}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 sm:mt-7 flex flex-wrap gap-2 sm:gap-3.5">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="group/btn relative inline-flex items-center justify-center gap-1.5 sm:gap-2 overflow-hidden rounded-full bg-primary px-3.5 py-2 sm:px-5 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-primary-foreground shadow-md transition-transform duration-200 hover:scale-[1.03] hover:-translate-y-0.5 active:scale-95 flex-1 sm:flex-initial"
              >
                <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  Live demo
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" aria-hidden="true" />
                </span>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-700 ease-out group-hover/btn:translate-x-full" aria-hidden="true" />
              </a>
            )}
            {item.githubUrl && (
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-border px-3.5 py-2 sm:px-5 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] transition-[transform,background-color,border-color] duration-200 hover:scale-[1.03] hover:-translate-y-0.5 active:scale-95 hover:bg-secondary hover:border-foreground/30 flex-1 sm:flex-initial"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                GitHub
              </a>
            )}
          </div>
        </div>
      </div>

      {item.steps && item.steps.length > 0 && (
        <div className="mt-5 sm:mt-8 rounded-2xl sm:rounded-3xl border border-border bg-secondary/50 p-2.5 sm:p-5">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="group/acc grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-left p-2.5 sm:p-4 rounded-xl sm:rounded-2xl hover:bg-card/60 transition-colors duration-200 cursor-pointer"
          >
            <span className="font-[family-name:var(--font-display)] text-xs sm:text-base font-bold uppercase tracking-tight text-foreground">
              {item.title} — from idea to web application
            </span>
            <ChevronDown
              className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          <div
            className={`grid overflow-hidden transition-[grid-template-rows,opacity,margin] duration-500 ease-out ${
              open ? "mt-3 sm:mt-5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="min-h-0">
              <ol className="grid gap-2 sm:gap-3.5 grid-cols-2 sm:grid-cols-2 lg:grid-cols-5">
                {item.steps.map((s, i) => {
                  const isLast = i === item.steps.length - 1 && item.steps.length % 2 !== 0;
                  return (
                    <li
                      key={`${s.n}-${i}`}
                      className={`group/step relative overflow-hidden rounded-xl sm:rounded-2xl border border-border bg-card p-2.5 sm:p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[var(--shadow-lift)] ${
                        isLast ? "col-span-2 sm:col-span-1" : ""
                      }`}
                    >
                      <p className="font-[family-name:var(--font-display)] text-lg sm:text-2xl font-bold text-muted-foreground transition-colors duration-200 group-hover/step:text-foreground">
                        {s.n}
                      </p>
                      <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.15em]">
                        {s.title}
                      </p>
                      <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs leading-snug text-muted-foreground group-hover/step:text-foreground">
                        {s.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Projects() {
  const { data } = usePortfolio();
  const { project } = data;
  const items = project.items || [];

  return (
    <section id="work" className="cv-auto mt-4 sm:mt-5 scroll-mt-28">
      <Reveal>
        <Card className="group overflow-hidden p-4 sm:p-8 xl:p-12 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] rounded-2xl sm:rounded-3xl">
          <SectionHeading kicker={project.kicker}>{project.heading}</SectionHeading>

          {items.map((item, idx) => (
            <ProjectCard key={item.id || idx} item={item} index={idx} />
          ))}
        </Card>
      </Reveal>
    </section>
  );
}
