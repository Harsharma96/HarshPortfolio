"use client";

import { Card, Reveal, SectionHeading } from "./Reveal";
import { usePortfolio } from "@/context/PortfolioContext";
import { resolveIcon } from "./IconResolver";

export function Skills() {
  const { data } = usePortfolio();
  const { skills } = data;

  return (
    <section id="skills" className="cv-auto mt-4 sm:mt-5 scroll-mt-28">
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
                          className="animate-float-subtle grid h-7 w-7 sm:h-10 sm:w-10 shrink-0 place-items-center rounded-lg sm:rounded-xl bg-primary text-primary-foreground shadow-xs transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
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
        </Card>
      </Reveal>
    </section>
  );
}
