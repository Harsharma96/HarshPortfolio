"use client";

import { Card, Reveal, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveIcon } from "./IconResolver";

export function Skills() {
  const { data } = usePortfolio();
  const { skills, hero } = data;

  // Build unique dynamic ticker list from admin-managed skills + hero stack
  const groupEntries = skills.groups.flatMap((g) =>
    g.items.map((label) => ({ label, iconName: g.iconName }))
  );
  const seen = new Set(groupEntries.map((e) => e.label.toLowerCase()));
  const extraStack = (hero.stack || [])
    .filter((s) => !seen.has(s.label.toLowerCase()))
    .map((s) => ({ label: s.label, iconName: s.iconName }));
  const tickerItems = [...groupEntries, ...extraStack];

  // Ensure each half is rich enough to loop seamlessly even on ultrawide displays
  const headlineItems = tickerItems.map((t) => t.label);

  return (
    <section id="skills" className="cv-auto pt-4 sm:pt-5 pb-1 scroll-mt-28">
      <Reveal>
        <Card className="p-4 sm:p-8 xl:p-12 rounded-2xl sm:rounded-3xl">
          <SectionHeading kicker={skills.kicker}>{skills.heading}</SectionHeading>

          <div className="mt-4 sm:mt-8 grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {skills.groups.map((g, i) => {
              const IconComponent = resolveIcon(g.iconName);
              const isLast = i === skills.groups.length - 1 && skills.groups.length % 2 !== 0;

              return (
                <div
                  key={g.title}
                  data-gsap="skill-card"
                  className={isLast ? "sm:col-span-2 lg:col-span-1" : ""}
                >
                  <Card
                    hover
                    className="group relative flex h-full flex-col justify-start overflow-hidden border-border bg-secondary/50 p-2.5 xs:p-3 sm:p-5 rounded-xl sm:rounded-2xl"
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span
                          className="animate-float-subtle grid h-7 w-7 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-lg sm:rounded-xl bg-primary text-primary-foreground transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                          style={{ animationDelay: `${i * 0.3}s` }}
                        >
                          <IconComponent className="h-3.5 w-3.5 sm:h-5 sm:w-5" aria-hidden="true" />
                        </span>
                        <h3 className="font-[family-name:var(--font-display)] text-xs sm:text-sm font-bold uppercase tracking-tight transition-transform duration-200 group-hover:translate-x-1 text-foreground">
                          {g.title}
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground sm:hidden">
                        {g.items.length} skills
                      </span>
                    </div>

                    {/* Mobile: Sleek, compact badge chips */}
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border/50 pt-2 sm:hidden">
                      {g.items.map((it) => (
                        <span
                          key={it}
                          className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-card px-2 py-0.5 text-[11px] font-medium text-foreground"
                        >
                          <span className="text-primary font-bold text-[10px]" aria-hidden="true">↳</span>
                          <span className="break-words">{it}</span>
                        </span>
                      ))}
                    </div>

                    {/* Desktop: Vertical list */}
                    <ul className="hidden sm:block mt-3.5 space-y-1.5 border-t border-border/60 pt-3">
                      {g.items.map((it) => (
                        <li
                          key={it}
                          data-gsap="skill-item"
                          className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs xl:text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-card hover:text-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-block text-xs text-primary font-bold transition-transform duration-200 group-hover:translate-x-1 shrink-0"
                          >
                            ↳
                          </span>
                          <span className="text-foreground font-medium break-words">{it}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              );
            })}
          </div>

          {/* Dual-Row Opposite-Direction GPU Skills Marquee (admin-synced, zero shadow/blur) */}
          {tickerItems.length > 0 && (
            <div className="mt-6 sm:mt-8 border-t border-border/60 pt-5 sm:pt-7 space-y-3 sm:space-y-4">
              {/* Row 1: Editorial uppercase display ticker moving left */}
              <div className="marquee-viewport relative overflow-hidden select-none" aria-label="Skills ticker">
                <div className="marquee-track-left flex w-max items-center will-change-transform">
                  {[0, 1].map((dup) => (
                    <div
                      key={dup}
                      aria-hidden={dup === 1}
                      className="flex shrink-0 items-center gap-5 sm:gap-8 pr-5 sm:pr-8"
                    >
                      {headlineItems.map((label, idx) => (
                        <span key={`${dup}-${label}-${idx}`} className="inline-flex items-center gap-5 sm:gap-8">
                          <span
                            className={`font-[family-name:var(--font-display)] text-lg sm:text-2xl xl:text-3xl font-bold uppercase tracking-tight transition-colors duration-200 hover:text-[var(--accent-a)] ${
                              idx % 2 === 0 ? "text-foreground" : "text-foreground/45"
                            }`}
                          >
                            {label}
                          </span>
                          <span
                            className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rotate-45"
                            style={{
                              background: idx % 2 === 0 ? "var(--accent-a)" : "var(--accent-b)",
                            }}
                            aria-hidden="true"
                          />
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2: Sleek icon pill chips moving right */}
              <div className="marquee-viewport relative overflow-hidden select-none">
                <div className="marquee-track-right flex w-max items-center will-change-transform">
                  {[0, 1].map((dup) => (
                    <div
                      key={dup}
                      aria-hidden={dup === 1}
                      className="flex shrink-0 items-center gap-2 sm:gap-3 pr-2 sm:pr-3"
                    >
                      {tickerItems.map((item, idx) => {
                        const ChipIcon = resolveIcon(item.iconName);
                        return (
                          <span
                            key={`${dup}-chip-${item.label}-${idx}`}
                            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1.5 sm:px-4 sm:py-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-foreground transition-colors duration-200 hover:border-[var(--accent-a)] hover:bg-card"
                          >
                            <ChipIcon
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: idx % 2 === 0 ? "var(--accent-a)" : "var(--accent-b)" }}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </Reveal>
    </section>
  );
}
