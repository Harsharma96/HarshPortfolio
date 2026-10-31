"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  y = 16,
  x = -12,
  scale = 1,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Card({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const isTransparent = isHovered || isClicked;
  const isDark =
    className.includes("bg-[#") ||
    className.includes("bg-black") ||
    className.includes("bg-primary");

  return (
    <motion.div
      onClick={() => setIsClicked((prev) => !prev)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => {
        setTimeout(() => setIsHovered(false), 1800);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsClicked(false);
      }}
      whileTap={{ scale: 0.985 }}
      whileHover={
        hover
          ? {
              y: -5,
              scale: 1.005,
              transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
            }
          : undefined
      }
      className={`group/card relative rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] border transition-all duration-700 ease-out select-none cursor-pointer ${
        isTransparent
          ? isDark
            ? "bg-black/30 backdrop-blur-xl border-white/40 shadow-[0_25px_60px_rgba(0,0,0,0.5)] text-white"
            : "bg-card/25 backdrop-blur-xl border-primary/50 shadow-[var(--shadow-lift)] text-card-foreground"
          : isDark
            ? "border-white/10 bg-[#090a0f] text-white shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
            : "bg-card border-border shadow-[var(--shadow-card)] text-card-foreground"
      } ${
        hover
          ? isDark
            ? "hover:border-white/30 hover:shadow-[0_28px_60px_rgba(0,0,0,0.6)]"
            : "hover:border-primary/50 hover:shadow-[var(--shadow-lift)]"
          : ""
      } ${
        isTransparent && isDark
          ? className.replace(/\bbg-\[#090a0f\]\b/g, "").replace(/\bbg-primary\b/g, "")
          : className
      }`}
    >
      {/* Subtle Slow Ambient Color Aura on Hover / Tap */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[32px] xl:rounded-[38px] transition-opacity duration-700 ease-out ${
          isTransparent ? "opacity-100" : "opacity-0"
        } ${
          isDark
            ? "bg-gradient-to-br from-white/15 via-primary/10 to-sky-400/10"
            : "bg-gradient-to-br from-primary/15 via-transparent to-sky-400/10"
        }`}
      />
      {children}
    </motion.div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
      className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground shadow-xs backdrop-blur-md transition-colors duration-300 hover:border-primary/40 hover:text-foreground"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-primary/70 animate-pulse" />
      {children}
    </motion.span>
  );
}

const HEADING_TEXT =
  "font-[family-name:var(--font-display)] text-3xl sm:text-5xl lg:text-7xl font-bold uppercase leading-[1.02] tracking-tight [text-wrap:balance]";

// Big display heading: shows as an outline, then fills in solid from left to right as it scrolls into view
export function FillHeading({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.4"] });
  // Spring smooths native wheel steps so the fill glides
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4, restDelta: 0.0005 });
  const inset = useTransform(smooth, [0, 1], [100, 0]);
  const clip = useMotionTemplate`inset(0 ${inset}% 0 0)`;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -12, y: 18 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`relative ${className}`}
    >
      {/* Fill colour stays inherited (currentColor), so the outline works on light and dark cards */}
      <h2
        className={HEADING_TEXT}
        style={{
          WebkitTextFillColor: "transparent",
          WebkitTextStroke: "1.5px color-mix(in oklab, currentColor 45%, transparent)",
        }}
      >
        {children}
      </h2>
      <motion.span
        aria-hidden
        style={{ clipPath: reduceMotion ? "none" : clip }}
        className={`absolute inset-0 block ${HEADING_TEXT}`}
      >
        {children}
      </motion.span>
    </motion.div>
  );
}

export function SectionHeading({
  children,
  kicker,
  aside,
}: {
  children: ReactNode;
  kicker?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col items-start gap-2 sm:gap-3">
        {kicker ? (
          <motion.div
            initial={{ opacity: 0, x: -16, y: 8 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <Label>{kicker}</Label>
          </motion.div>
        ) : null}
        <FillHeading>{children}</FillHeading>
      </div>
      {aside}
    </div>
  );
}
