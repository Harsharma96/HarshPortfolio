"use client";

import { useEffect, useRef } from "react";

// Generates an organic, realistic radial silk spider-web with varied anchor tension
function buildRealisticWeb(
  cx: number,
  cy: number,
  maxR: number,
  spokes: number,
  rings: number,
  startDeg: number,
  endDeg: number
) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const angles: number[] = [];
  const spokeLengths: number[] = [];
  const spokePaths: string[] = [];
  const ringPaths: string[] = [];
  const dewDrops: Array<{ x: number; y: number; r: number }> = [];

  for (let i = 0; i <= spokes; i++) {
    // Tiny organic jitter so it feels hand-spun, not rigid CAD
    const jitter = i === 0 || i === spokes ? 0 : Math.sin(i * 2.3) * 1.6;
    const deg = startDeg + ((endDeg - startDeg) * i) / spokes + jitter;
    const rad = toRad(deg);
    const lenFactor = 0.92 + Math.abs(Math.cos(i * 1.7)) * 0.14;
    angles.push(rad);
    spokeLengths.push(maxR * lenFactor);

    const x2 = cx + Math.cos(rad) * maxR * lenFactor;
    const y2 = cy + Math.sin(rad) * maxR * lenFactor;
    spokePaths.push(`M${cx},${cy} L${x2.toFixed(1)},${y2.toFixed(1)}`);
  }

  for (let r = 1; r <= rings; r++) {
    const baseT = Math.pow(r / rings, 1.18);
    let d = "";
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const radius = spokeLengths[i] * baseT;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;

      if (i === 0) {
        d += `M${x.toFixed(1)},${y.toFixed(1)}`;
      } else {
        const prevA = angles[i - 1];
        const prevR = spokeLengths[i - 1] * baseT;
        const midA = (prevA + a) / 2;
        // Authentic inward scalloped catenary curve between silk spokes
        const sag = 0.84 + (r % 2 === 0 ? 0.02 : -0.015);
        const sagR = ((prevR + radius) / 2) * sag;
        const qx = cx + Math.cos(midA) * sagR;
        const qy = cy + Math.sin(midA) * sagR;
        d += ` Q${qx.toFixed(1)},${qy.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
      }

      // Subtle morning-dew highlights along outer rings
      if (r >= 3 && r % 2 === 1 && (i + r) % 3 === 0) {
        dewDrops.push({
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          r: r >= rings - 2 ? 2.1 : 1.5,
        });
      }
    }
    ringPaths.push(d);
  }

  return { spokePaths, ringPaths, dewDrops };
}

const TOP_RIGHT_WEB = buildRealisticWeb(520, 0, 490, 11, 10, 90, 182);
const BOTTOM_LEFT_WEB = buildRealisticWeb(0, 420, 390, 8, 8, -90, 2);

export function SpiderWebBackground() {
  const topWebRef = useRef<SVGSVGElement | null>(null);
  const bottomWebRef = useRef<SVGSVGElement | null>(null);
  const silkLineRightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let rafId: number | null = null;
    let maxScroll = 0;
    let lastScrollY = window.scrollY;
    let targetVel = 0;
    let smoothVel = 0;
    let smoothProgress = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let running = false;

    const recalc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const tick = () => {
      rafId = null;
      if (maxScroll === 0) recalc();

      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      smoothProgress += (progress - smoothProgress) * 0.14;
      smoothVel += (targetVel - smoothVel) * 0.18;
      // Spring velocity back toward 0 smoothly once scrolling stops ("khichna & settle")
      targetVel *= 0.84;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.1;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.1;

      // Clamp elastic pull so it looks natural and silky, never distorted
      const pull = Math.max(-0.14, Math.min(0.18, smoothVel * 0.0022));

      if (topWebRef.current) {
        const sx = (1 + smoothProgress * 0.07 - pull * 0.25).toFixed(4);
        const sy = (1 + smoothProgress * 0.12 + pull * 1.15).toFixed(4);
        const skewY = (pull * -14).toFixed(2);
        const tx = (smoothMouseX * -14).toFixed(1);
        const ty = (smoothProgress * 18 + smoothMouseY * -10 + pull * 28).toFixed(1);
        topWebRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sx}, ${sy}) skewY(${skewY}deg)`;
      }

      if (bottomWebRef.current) {
        const sx = (1 + smoothProgress * 0.08 + pull * 0.2).toFixed(4);
        const sy = (1 + smoothProgress * 0.1 - pull * 0.95).toFixed(4);
        const skewX = (pull * 10).toFixed(2);
        const tx = (smoothMouseX * 10).toFixed(1);
        const ty = (-smoothProgress * 16 + smoothMouseY * 8 + pull * -18).toFixed(1);
        bottomWebRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sx}, ${sy}) skewX(${skewX}deg)`;
      }

      if (silkLineRightRef.current) {
        const lineScale = (0.35 + smoothProgress * 0.65 + Math.abs(pull) * 0.35).toFixed(4);
        silkLineRightRef.current.style.transform = `scale3d(1, ${lineScale}, 1)`;
      }

      const stillMoving =
        Math.abs(targetVel) > 0.15 ||
        Math.abs(smoothVel) > 0.15 ||
        Math.abs(progress - smoothProgress) > 0.001 ||
        Math.abs(targetMouseX - smoothMouseX) > 0.005 ||
        Math.abs(targetMouseY - smoothMouseY) > 0.005;

      if (stillMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (!running) {
        running = true;
        if (rafId === null) rafId = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      targetVel = Math.max(-90, Math.min(90, y - lastScrollY));
      lastScrollY = y;
      kick();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    };

    window.addEventListener("load", recalc, { once: true });
    window.addEventListener("resize", recalc, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    if (isDesktop) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      window.removeEventListener("load", recalc);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", onScroll);
      if (isDesktop) {
        window.removeEventListener("pointermove", onPointerMove);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Top-Right Realistic Elastic Silk Web */}
      <svg
        ref={topWebRef}
        viewBox="0 0 520 520"
        fill="none"
        className="absolute -top-3 -right-3 h-[310px] w-[310px] sm:h-[460px] sm:w-[460px] lg:h-[580px] lg:w-[580px] origin-top-right opacity-[0.17] dark:opacity-[0.3] will-change-transform transition-opacity duration-500"
      >
        <defs>
          <linearGradient id="silkTR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-a)" />
            <stop offset="50%" stopColor="var(--foreground)" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--accent-b)" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <g stroke="url(#silkTR)" strokeWidth="1.2" strokeLinecap="round">
          {TOP_RIGHT_WEB.spokePaths.map((d, i) => (
            <path key={`s-${i}`} d={d} />
          ))}
        </g>
        <g stroke="url(#silkTR)" strokeWidth="0.95" strokeLinecap="round">
          {TOP_RIGHT_WEB.ringPaths.map((d, i) => (
            <path key={`r-${i}`} d={d} />
          ))}
        </g>
        <g fill="var(--accent-a)" opacity="0.55">
          {TOP_RIGHT_WEB.dewDrops.map((drop, i) => (
            <circle key={`d-${i}`} cx={drop.x} cy={drop.y} r={drop.r} />
          ))}
        </g>
      </svg>

      {/* Bottom-Left Realistic Counter-Anchor Silk Web */}
      <svg
        ref={bottomWebRef}
        viewBox="0 0 420 420"
        fill="none"
        className="absolute -bottom-3 -left-3 h-[240px] w-[240px] sm:h-[350px] sm:w-[350px] lg:h-[440px] lg:w-[440px] origin-bottom-left opacity-[0.13] dark:opacity-[0.24] will-change-transform transition-opacity duration-500"
      >
        <defs>
          <linearGradient id="silkBL" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-b)" />
            <stop offset="55%" stopColor="var(--foreground)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--accent-a)" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <g stroke="url(#silkBL)" strokeWidth="1.1" strokeLinecap="round">
          {BOTTOM_LEFT_WEB.spokePaths.map((d, i) => (
            <path key={`bs-${i}`} d={d} />
          ))}
        </g>
        <g stroke="url(#silkBL)" strokeWidth="0.9" strokeLinecap="round">
          {BOTTOM_LEFT_WEB.ringPaths.map((d, i) => (
            <path key={`br-${i}`} d={d} />
          ))}
        </g>
        <g fill="var(--accent-b)" opacity="0.45">
          {BOTTOM_LEFT_WEB.dewDrops.map((drop, i) => (
            <circle key={`bd-${i}`} cx={drop.x} cy={drop.y} r={drop.r} />
          ))}
        </g>
      </svg>

      {/* Live vertical anchor silk strand stretching smoothly down the right edge as you scroll */}
      <div
        ref={silkLineRightRef}
        className="absolute top-0 right-6 sm:right-12 lg:right-16 h-full w-px origin-top opacity-25 dark:opacity-40 will-change-transform"
        style={{
          transform: "scale3d(1, 0.35, 1)",
          background:
            "linear-gradient(to bottom, var(--accent-a) 0%, var(--foreground) 45%, transparent 100%)",
        }}
      />
    </div>
  );
}
