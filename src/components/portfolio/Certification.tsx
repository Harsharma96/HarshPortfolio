"use client";

import { Award } from "lucide-react";
import { Card, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";

export function Certification() {
  const { data } = usePortfolio();
  const { certification } = data;

  return (
    <section
      data-gsap="cert-section"
      className="cv-auto pt-4 sm:pt-5 pb-1 grid gap-3.5 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-stretch"
    >
      {/* 1. Certification Credential Card */}
      <div data-gsap="cert-card" className="h-full">
        <Card hover className="group h-full p-5 sm:p-8 xl:p-12">
          <SectionHeading kicker={certification.kicker}>{certification.heading}</SectionHeading>

          <div className="mt-5 sm:mt-7 rounded-2xl sm:rounded-3xl border border-border bg-secondary/50 p-4 sm:p-6 transition-colors duration-300 group-hover:border-[var(--accent-a)]/40 relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 sm:gap-4">
              <span
                className="grid h-11 w-11 sm:h-12 sm:w-12 shrink-0 place-items-center rounded-xl sm:rounded-2xl text-[#090a0f] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6"
                style={{ background: "var(--accent-a)" }}
              >
                <Award className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-[family-name:var(--font-display)] text-sm xs:text-base sm:text-lg xl:text-xl font-bold uppercase leading-tight tracking-tight">
                  {certification.certTitle}
                </h3>
                <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs xl:text-sm uppercase tracking-[0.14em] sm:tracking-[0.18em] text-muted-foreground font-medium">
                  {certification.meta}
                </p>
              </div>
            </div>

            <ul className="relative z-10 mt-4 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
              {certification.topics.map((t) => (
                <li
                  key={t}
                  data-gsap="cert-topic"
                  className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground hover:border-[var(--accent-a)]/60"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {/* 2. Developer Mindset Card — Single clean editorial card (no nested double box!) */}
      <div data-gsap="mindset-card" className="h-full">
        <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border border-white/12 bg-[#0b0c0f] p-5 sm:p-8 xl:p-12 text-white transition-colors duration-300 hover:border-[var(--accent-a)]/55 select-none">
          {/* Top accent sweep hairline on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            style={{ background: "linear-gradient(90deg, var(--accent-a), var(--accent-b))" }}
          />

          {/* Subtle oversized decorative quote mark */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-2 sm:right-8 sm:top-4 font-[family-name:var(--font-sans)] text-[6rem] sm:text-[9rem] font-extrabold leading-none text-white/[0.04]"
          >
            &ldquo;
          </span>

          {/* Kicker */}
          <p className="relative z-10 inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ background: "var(--accent-a)" }}
              aria-hidden="true"
            />
            {certification.mindsetKicker}
          </p>

          {/* Editorial Quote */}
          <blockquote className="relative z-10 my-6 sm:my-8 font-[family-name:var(--font-display)] text-xl xs:text-2xl sm:text-3xl xl:text-[2.45rem] font-bold uppercase leading-[1.08] tracking-tight text-white">
            {certification.quote}
          </blockquote>

          {/* Clean Theme-Matched Mantra Row */}
          <div className="relative z-10 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-white/10 pt-4 sm:pt-5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-white/90">
            <span data-gsap="mantra-word">LEARN</span>
            <span
              data-gsap="mantra-word"
              className="font-extrabold"
              style={{ color: "var(--accent-a)" }}
              aria-hidden="true"
            >
              →
            </span>
            <span data-gsap="mantra-word">BUILD</span>
            <span
              data-gsap="mantra-word"
              className="font-extrabold"
              style={{ color: "var(--accent-b)" }}
              aria-hidden="true"
            >
              →
            </span>
            <span data-gsap="mantra-word">IMPROVE</span>
            <span
              data-gsap="mantra-word"
              className="font-extrabold"
              style={{ color: "var(--accent-a)" }}
              aria-hidden="true"
            >
              →
            </span>
            <span data-gsap="mantra-word">REPEAT</span>
          </div>
        </article>
      </div>
    </section>
  );
}
