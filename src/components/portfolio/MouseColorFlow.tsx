"use client";

import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  hue: number;
  vx: number;
  vy: number;
}

// Curated minimalist hue sequence (Rose -> Coral -> Amber -> Emerald -> Sky -> Iris)
const HUES = [350, 24, 42, 158, 199, 258];

export function MouseColorFlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let rafId: number | null = null;
    let lastX = -999;
    let lastY = -999;
    let huePos = 0;

    const points: TrailPoint[] = [];
    const MAX_POINTS = 34;
    const MAX_AGE = 26;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getFlowHue = (pos: number) => {
      const idx = Math.floor(pos) % HUES.length;
      const nextIdx = (idx + 1) % HUES.length;
      const frac = pos - Math.floor(pos);
      let diff = HUES[nextIdx] - HUES[idx];
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      return (HUES[idx] + diff * frac + 360) % 360;
    };

    const draw = () => {
      rafId = null;
      ctx.clearRect(0, 0, width, height);

      if (points.length === 0) return;

      const isDark = document.documentElement.classList.contains("dark");
      const baseAlpha = isDark ? 0.42 : 0.34;
      const lightness = isDark ? 64 : 52;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Draw smooth tapered multi-color ribbon segments (zero shadowBlur, pure GPU 2D stroke)
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const life = 1 - curr.age / MAX_AGE;
        if (life <= 0) continue;

        const progress = i / points.length;
        const speed = Math.min(18, Math.hypot(curr.vx, curr.vy));
        const strokeWidth = Math.max(1.2, (2 + speed * 0.24) * life * (0.4 + progress * 0.6));

        const midX = (prev.x + curr.x) * 0.5;
        const midY = (prev.y + curr.y) * 0.5;

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.quadraticCurveTo(midX, midY, curr.x, curr.y);
        ctx.strokeStyle = `hsla(${curr.hue.toFixed(1)}, 88%, ${lightness}%, ${(life * baseAlpha).toFixed(3)})`;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();

        // Crisp slender bright inner core filament for flowing silk look
        if (life > 0.35) {
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `hsla(${((curr.hue + 14) % 360).toFixed(1)}, 96%, ${isDark ? 78 : 60}%, ${(life * 0.5).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, strokeWidth * 0.36);
          ctx.stroke();
        }
      }

      // Soft colored tip bead right at cursor head
      const head = points[points.length - 1];
      if (head && head.age < MAX_AGE * 0.6) {
        const headLife = 1 - head.age / (MAX_AGE * 0.6);
        const r = 10 + headLife * 6;
        const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, r);
        grad.addColorStop(0, `hsla(${head.hue.toFixed(1)}, 92%, ${isDark ? 70 : 56}%, ${(headLife * 0.35).toFixed(3)})`);
        grad.addColorStop(1, `hsla(${head.hue.toFixed(1)}, 92%, ${isDark ? 70 : 56}%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(head.x, head.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Age & prune points
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += 1;
        if (points[i].age >= MAX_AGE) {
          points.splice(i, 1);
        }
      }

      if (points.length > 0) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX;
      const y = e.clientY;
      const vx = lastX < -100 ? 0 : x - lastX;
      const vy = lastY < -100 ? 0 : y - lastY;
      const dist = Math.hypot(vx, vy);

      if (dist < 2.5 && points.length > 0) return;

      lastX = x;
      lastY = y;
      huePos = (huePos + Math.min(0.14, 0.03 + dist * 0.0022)) % HUES.length;

      points.push({ x, y, age: 0, hue: getFlowHue(huePos), vx, vy });
      if (points.length > MAX_POINTS) {
        points.shift();
      }

      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerLeave = () => {
      lastX = -999;
      lastY = -999;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[90] pointer-events-none select-none"
    />
  );
}
