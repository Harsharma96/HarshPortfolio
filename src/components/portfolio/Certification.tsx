"use client";

import { Award } from "lucide-react";
import { Card, Reveal, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";

export function Certification() {
  const { data } = usePortfolio();
  const { certification } = data;

  return (
    <section className="cv-auto mt-4 sm:mt-5 grid gap-3.5 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* 1. Certification Credential Card */}
      <Reveal>
        <Card hover className="group h-full p-4 sm:p-8 xl:p-12 rounded-2xl sm:rounded-3xl">
          <SectionHeading kicker={certification.kicker}>{certification.heading}</SectionHeading>

          <div className="mt-4 sm:mt-7 rounded-xl sm:rounded-3xl border border-border bg-secondary/50 p-3.5 sm:p-6 transition-colors duration-300 group-hover:border-primary/50 relative overflow-hidden shadow-xs">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-xl sm:rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-gradient-to-br from-primary/10 via-transparent to-sky-400/10"
            />

            <div className="relative z-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:gap-4">
              <span className="animate-float-subtle grid h-10 w-10 sm:h-12 sm:w-12 shrink-0 place-items-center rounded-xl sm:rounded-2xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                <Award className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-display)] text-sm xs:text-base sm:text-lg xl:text-xl font-bold uppercase leading-tight tracking-tight transition-transform duration-200 group-hover:translate-x-1">
                  {certification.certTitle}
                </h3>
                <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs xl:text-sm uppercase tracking-[0.14em] sm:tracking-[0.18em] text-muted-foreground font-medium">
                  {certification.meta}
                </p>
              </div>
            </div>

            <ul className="relative z-10 mt-3.5 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
              {certification.topics.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-muted-foreground shadow-xs transition-colors duration-200 hover:text-primary-foreground hover:bg-primary hover:border-primary/50"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </Reveal>

      {/* 2. Developer Mindset Card with GPU-composited rotating border beam */}
      <Reveal delay={0.08}>
        <div className="group relative h-full w-full rounded-2xl sm:rounded-3xl p-[1px] select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl opacity-45 group-hover:opacity-80 transition-opacity duration-500"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 40%, rgba(56,189,248,0.35) 100%)",
            }}
          />

          <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-[#090a0f] p-4 sm:p-8 xl:p-12 text-white shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-colors duration-300 hover:border-white/30">
            {/* Soft radial aurora glows (zero expensive CSS blur filter) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(168,85,247,0.14) 45%, transparent 72%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-12 -bottom-12 h-56 w-56 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)",
              }}
            />

            <p className="relative z-10 text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.25em] text-white/80 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" aria-hidden="true" />
              {certification.mindsetKicker}
            </p>

            <blockquote className="relative z-10 mt-3 sm:mt-5 font-[family-name:var(--font-display)] text-lg xs:text-xl sm:text-3xl xl:text-4xl font-bold uppercase leading-[1.08] tracking-tight text-white">
              {certification.quote}
            </blockquote>

            <div className="relative z-10 mt-3.5 sm:mt-6 text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white/90 flex items-center gap-1.5 flex-wrap">
              <span>LEARN</span>
              <span className="text-sky-400 font-extrabold" aria-hidden="true">→</span>
              <span>BUILD</span>
              <span className="text-emerald-400 font-extrabold" aria-hidden="true">→</span>
              <span>IMPROVE</span>
              <span className="text-purple-400 font-extrabold" aria-hidden="true">→</span>
              <span>REPEAT</span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
