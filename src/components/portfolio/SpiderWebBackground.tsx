"use client";

import { useEffect, useRef } from "react";

// Generates authentic radial spider-web spokes + scalloped concentric silk arcs
function buildWebPaths(cx: number, cy: number, maxR: number, spokes: number, rings: number, startAngleDeg: number, endAngleDeg: number) {
  const spokePaths: string[] = [];
  const ringPaths: string[] = [];
  const toRad = (d: number) => (d * Math.PI) / 180;
  const angles: number[] = [];

  for (let i = 0; i <= spokes; i++) {
    const deg = startAngleDeg + ((endAngleDeg - startAngleDeg) * i) / spokes;
    const rad = toRad(deg);
    angles.push(rad);
    const x2 = (cx + Math.cos(rad) * maxR).toFixed(1);
    const y2 = (cy + Math.sin(rad) * maxR).toFixed(1);
    spokePaths.push(`M${cx},${cy} L${x2},${y2}`);
  }

  for (let r = 1; r <= rings; r++) {
    const radius = (maxR * Math.pow(r / rings, 1.15));
    let d = "";
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      if (i === 0) {
        d += `M${x.toFixed(1)},${y.toFixed(1)}`;
      } else {
        const prevA = angles[i - 1];
        const midA = (prevA + a) / 2;
        // Authentic inward scalloped curve between spokes
        const sagR = radius * 0.86;
        const qx = cx + Math.cos(midA) * sagR;
        const qy = cy + Math.sin(midA) * sagR;
        d += ` Q${qx.toFixed(1)},${qy.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
      }
    }
    ringPaths.push(d);
  }

  return { spokePaths, ringPaths };
}

const TOP_RIGHT_WEB = buildWebPaths(480, 0, 460, 9, 8, 92, 182);
const BOTTOM_LEFT_WEB = buildWebPaths(0, 380, 360, 7, 6, -88, 2);

export function SpiderWebBackground() {
  const runnerRef = useRef<HTMLDivElement | null>(null);
  const topWebRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId: number | null = null;
    let maxScroll = 0;

    const recalc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      rafId = null;
      if (maxScroll === 0) recalc();
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      // Spider-Man glides / runs gracefully along the silk arc on scroll (pure GPU transform)
      if (runnerRef.current) {
        const travelY = p * 260;
        const swayX = Math.sin(p * Math.PI * 2.5) * -18;
        const tilt = Math.cos(p * Math.PI * 2.5) * 6;
        runnerRef.current.style.transform = `translate3d(${swayX.toFixed(1)}px, ${travelY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      }

      if (topWebRef.current) {
        topWebRef.current.style.transform = `scale(${(1 + p * 0.06).toFixed(3)})`;
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    window.addEventListener("load", recalc, { once: true });
    window.addEventListener("resize", recalc, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("load", recalc);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Top-Right Iconic Radial Spider-Web (Jaal) */}
      <svg
        ref={topWebRef}
        viewBox="0 0 480 480"
        fill="none"
        className="spider-web-top absolute -top-2 -right-2 h-[300px] w-[300px] sm:h-[430px] sm:w-[430px] lg:h-[520px] lg:w-[520px] origin-top-right opacity-[0.14] dark:opacity-[0.26] transition-opacity duration-500"
      >
        <defs>
          <linearGradient id="webGradTR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-a)" />
            <stop offset="55%" stopColor="var(--foreground)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--accent-b)" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <g stroke="url(#webGradTR)" strokeWidth="1.25" strokeLinecap="round">
          {TOP_RIGHT_WEB.spokePaths.map((d, i) => (
            <path key={`s-${i}`} d={d} />
          ))}
        </g>
        <g stroke="url(#webGradTR)" strokeWidth="1.1" strokeLinecap="round">
          {TOP_RIGHT_WEB.ringPaths.map((d, i) => (
            <path key={`r-${i}`} d={d} />
          ))}
        </g>
      </svg>

      {/* Bottom-Left Subtle Anchor Spider-Web (Jaal) */}
      <svg
        viewBox="0 0 380 380"
        fill="none"
        className="absolute -bottom-2 -left-2 h-[220px] w-[220px] sm:h-[320px] sm:w-[320px] lg:h-[400px] lg:w-[400px] origin-bottom-left opacity-[0.1] dark:opacity-[0.2] transition-opacity duration-500"
      >
        <defs>
          <linearGradient id="webGradBL" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-b)" />
            <stop offset="60%" stopColor="var(--foreground)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--accent-a)" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <g stroke="url(#webGradBL)" strokeWidth="1.15" strokeLinecap="round">
          {BOTTOM_LEFT_WEB.spokePaths.map((d, i) => (
            <path key={`bs-${i}`} d={d} />
          ))}
        </g>
        <g stroke="url(#webGradBL)" strokeWidth="1" strokeLinecap="round">
          {BOTTOM_LEFT_WEB.ringPaths.map((d, i) => (
            <path key={`br-${i}`} d={d} />
          ))}
        </g>
      </svg>

      {/* Minimalist Hanging/Running Spider-Man Silhouette on Live Silk Strand */}
      <div
        ref={runnerRef}
        className="absolute top-0 right-5 sm:right-12 lg:right-16 origin-top"
      >
        <div className="spider-swing flex flex-col items-center origin-top">
          {/* Silk web thread extending from top corner */}
          <div
            className="w-[1.5px] h-24 sm:h-36 lg:h-44 opacity-30 dark:opacity-50"
            style={{
              background:
                "linear-gradient(to bottom, var(--accent-a), var(--foreground))",
            }}
          />

          {/* Iconic minimalist Spider-Man crouched / swinging silhouette */}
          <svg
            viewBox="0 0 120 120"
            className="h-14 w-14 sm:h-20 sm:w-20 lg:h-24 lg:w-24 -mt-1.5 opacity-[0.22] dark:opacity-[0.38] transition-opacity duration-500"
            fill="none"
          >
            {/* Main silhouetted acrobatic hero pose */}
            <g fill="currentColor" className="text-foreground">
              {/* Hand gripping web strand */}
              <circle cx="60" cy="10" r="4" />
              {/* Extended right arm up to silk line */}
              <path d="M58 12 L52 38 L61 42 L63 13 Z" />
              {/* Torso (dynamic angled) */}
              <path d="M46 40 C52 36 67 36 72 44 L66 68 C58 72 50 70 46 64 Z" />
              {/* Head (inverted/angled mask shape) */}
              <ellipse cx="62" cy="34" rx="10" ry="12" transform="rotate(14 62 34)" />
              {/* Left arm reaching dynamically outward for web sling */}
              <path d="M70 44 L96 54 L94 60 L66 52 Z" />
              <circle cx="97" cy="57" r="3.5" />
              {/* Bent upper leg */}
              <path d="M47 62 L24 54 L20 74 L28 76 L32 62 L49 70 Z" />
              {/* Extended trailing leg */}
              <path d="M62 66 L76 92 L62 108 L55 104 L67 90 L55 72 Z" />
            </g>

            {/* Iconic sharp white/accent mask eyes */}
            <path
              d="M57 32 C60 28 65 29 66 33 C63 34 59 34 57 32 Z"
              fill="var(--accent-a)"
            />
            <path
              d="M68 31 C70 30 72 32 71 35 C69 35 67 33 68 31 Z"
              fill="var(--accent-a)"
            />

            {/* Minimal spider chest glint */}
            <path
              d="M57 49 L62 47 L64 53 L59 55 Z"
              fill="var(--accent-b)"
              opacity="0.85"
            />

            {/* Faint web shooting line from left wrist */}
            <line
              x1="97"
              y1="57"
              x2="120"
              y2="46"
              stroke="var(--accent-a)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />
          </svg>
        </div>
      </div>

      {/* Tiny delicate hanging spider on the bottom-left web */}
      <div className="absolute bottom-[140px] sm:bottom-[190px] left-[76px] sm:left-[120px] hidden sm:flex flex-col items-center opacity-[0.18] dark:opacity-[0.34] spider-bob">
        <div
          className="w-px h-14"
          style={{ background: "var(--accent-b)" }}
        />
        <svg viewBox="0 0 36 36" className="h-5 w-5 -mt-0.5 text-foreground" fill="currentColor">
          <ellipse cx="18" cy="21" rx="4.5" ry="6" />
          <circle cx="18" cy="13" r="3" />
          <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M15 13 L8 8 L4 11" />
            <path d="M14 16 L6 16 L3 21" />
            <path d="M14 20 L6 23 L4 29" />
            <path d="M15 24 L9 29 L8 34" />
            <path d="M21 13 L28 8 L32 11" />
            <path d="M22 16 L30 16 L33 21" />
            <path d="M22 20 L30 23 L32 29" />
            <path d="M21 24 L27 29 L28 34" />
          </g>
        </svg>
      </div>
    </div>
  );
}
