"use client";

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
  const letters = brandName.split("");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="cv-auto mt-8 sm:mt-12 pb-6 sm:pb-10">
      <div
        data-gsap="footer-card"
        className="overflow-hidden rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border border-white/10 bg-[#0b0c0f] text-white px-5 pt-7 pb-5 sm:px-9 sm:pt-12 sm:pb-7 lg:px-12 lg:pt-14"
      >
        {/* Top Row: Big Email + Arrow on Left, 3 Clean Columns on Right */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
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

          {/* Right: 3 Minimal Columns (Site / Stack / Follow) */}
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
        <div className="mt-8 sm:mt-12 border-t border-white/12" aria-hidden="true" />

        {/* Monumental Animated Name Wordmark */}
        <div className="relative overflow-hidden py-4 sm:py-6 lg:py-8 select-none">
          <p
            aria-label={brandName}
            className="flex items-baseline justify-between font-[family-name:var(--font-sans)] font-bold leading-[0.82] tracking-[-0.055em] text-white"
            style={{
              fontSize: "clamp(4.4rem, 23.5vw, 19rem)",
            }}
          >
            <span className="flex items-baseline w-full justify-between">
              {letters.map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="inline-block overflow-hidden py-[0.06em]">
                  <span
                    data-gsap="footer-letter"
                    className="footer-letter inline-block cursor-default transition-[transform,color] duration-300 ease-out hover:-translate-y-[0.06em]"
                  >
                    {ch}
                  </span>
                </span>
              ))}
              <span
                data-gsap="footer-letter"
                aria-hidden="true"
                className="inline-block h-[0.14em] w-[0.14em] shrink-0 rounded-full mb-[0.06em] transition-transform duration-300 hover:scale-125"
                style={{ background: "var(--accent-a)" }}
              />
            </span>
          </p>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="border-t border-white/12 pt-4 sm:pt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] sm:text-xs text-white/50">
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
