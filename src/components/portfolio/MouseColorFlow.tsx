"use client";

import { useEffect, useRef } from "react";

interface ColorBloom {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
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

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let lastX = -999;
    let lastY = -999;
    let smoothX = -999;
    let smoothY = -999;
    let targetX = -999;
    let targetY = -999;
    let huePos = 0;
    let pointerActive = false;

    const blooms: ColorBloom[] = [];
    const MAX_BLOOMS = 18;

    const resize = () => {
      // Half-res backing store for velvety smooth gradients & ultra-low GPU cost
      dpr = Math.min(window.devicePixelRatio || 1, 1);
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

      const isDark = document.documentElement.classList.contains("dark");
      const lightness = isDark ? 58 : 54;
      const sat = isDark ? 82 : 76;

      // Primary soft ambient halo smoothly trailing cursor in background
      if (pointerActive && targetX > -100) {
        smoothX += (targetX - smoothX) * 0.1;
        smoothY += (targetY - smoothY) * 0.1;
        const primaryHue = getFlowHue(huePos);
        const r = 240;
        const g = ctx.createRadialGradient(smoothX, smoothY, 0, smoothX, smoothY, r);
        g.addColorStop(0, `hsla(${primaryHue.toFixed(1)}, ${sat}%, ${lightness}%, ${isDark ? 0.16 : 0.11})`);
        g.addColorStop(0.45, `hsla(${((primaryHue + 28) % 360).toFixed(1)}, ${sat}%, ${lightness}%, ${isDark ? 0.07 : 0.05})`);
        g.addColorStop(1, `hsla(${primaryHue.toFixed(1)}, ${sat}%, ${lightness}%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting watercolor color blooms left behind cursor path
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.age += 1;
        if (b.age >= b.maxAge) {
          blooms.splice(i, 1);
          continue;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;

        const t = b.age / b.maxAge;
        const fade = Math.sin(t * Math.PI) * (1 - t * 0.35);
        b.radius = b.maxRadius * (0.45 + 0.55 * Math.min(1, t * 1.6));

        const alpha = fade * (isDark ? 0.14 : 0.09);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
        grad.addColorStop(0, `hsla(${b.hue.toFixed(1)}, ${sat}%, ${lightness}%, ${alpha.toFixed(4)})`);
        grad.addColorStop(0.55, `hsla(${((b.hue + 18) % 360).toFixed(1)}, ${sat}%, ${lightness}%, ${(alpha * 0.38).toFixed(4)})`);
        grad.addColorStop(1, `hsla(${b.hue.toFixed(1)}, ${sat}%, ${lightness}%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const needsMore =
        blooms.length > 0 ||
        (pointerActive && (Math.abs(targetX - smoothX) > 0.6 || Math.abs(targetY - smoothY) > 0.6));

      if (needsMore) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX;
      const y = e.clientY;

      if (!pointerActive) {
        pointerActive = true;
        smoothX = x;
        smoothY = y;
      }
      targetX = x;
      targetY = y;

      const vx = lastX < -100 ? 0 : x - lastX;
      const vy = lastY < -100 ? 0 : y - lastY;
      const dist = Math.hypot(vx, vy);

      if (dist >= 22 || blooms.length === 0) {
        lastX = x;
        lastY = y;
        huePos = (huePos + 0.18) % HUES.length;

        blooms.push({
          x,
          y,
          radius: 80,
          maxRadius: 190 + Math.min(110, dist * 1.4),
          age: 0,
          maxAge: 95,
          hue: getFlowHue(huePos),
          vx: vx * 0.04,
          vy: vy * 0.04,
        });
        if (blooms.length > MAX_BLOOMS) blooms.shift();
      }

      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      lastX = -999;
      lastY = -999;
      targetX = -999;
      targetY = -999;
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
      className="absolute inset-0 pointer-events-none select-none"
    />
  );
}
