"use client";

import { useEffect, useRef } from "react";

interface NodePoint {
  origX: number;
  origY: number;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  amplitude: number;
  decay: number;
}

export function InteractiveJaalBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect reduced motion preference and skip heavy physics canvas on mobile/touch devices
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
      window.innerWidth < 768
    ) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animFrameId: number | null = null;
    let resizeTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let spacing = 64;
    let cols = 0;
    let rows = 0;
    let grid: NodePoint[][] = [];
    let isDarkMode = false;
    let time = 0;
    let lastFrameTime = 0;
    let isVisible = !document.hidden;

    const mouse = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      active: false,
      radius: 230,
      radiusSq: 230 * 230,
      pullStrength: 0.65,
    };

    const ripples: Ripple[] = [];

    const checkDarkMode = () => {
      isDarkMode =
        document.documentElement.classList.contains("dark") ||
        window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const initGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Slightly wider grid on mobile to drastically reduce CPU work
      spacing = width < 768 ? 78 : 66;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const margin = spacing * 2;
      cols = Math.ceil((width + margin * 2) / spacing) + 1;
      rows = Math.ceil((height + margin * 2) / spacing) + 1;

      grid = [];
      for (let c = 0; c < cols; c++) {
        grid[c] = [];
        for (let r = 0; r < rows; r++) {
          const origX = c * spacing - margin;
          const origY = r * spacing - margin;
          grid[c][r] = {
            origX,
            origY,
            baseX: origX,
            baseY: origY,
            x: origX,
            y: origY,
            vx: 0,
            vy: 0,
          };
        }
      }
    };

    const renderFrame = (now: number) => {
      if (disposed || !isVisible) {
        animFrameId = null;
        return;
      }

      const isInteracting = mouse.active || ripples.length > 0;
      // Throttle to ~24fps when idle, 60fps during active cursor/ripple interaction
      const minInterval = isInteracting ? 16 : 42;
      if (now - lastFrameTime < minInterval) {
        animFrameId = requestAnimationFrame(renderFrame);
        return;
      }
      const dt = Math.min((now - lastFrameTime) / 1000 || 0.016, 0.05);
      lastFrameTime = now;
      time += dt;

      if (mouse.active) {
        if (mouse.x < -1000) {
          mouse.x = mouse.targetX;
          mouse.y = mouse.targetY;
          mouse.prevX = mouse.x;
          mouse.prevY = mouse.y;
        } else {
          mouse.prevX = mouse.x;
          mouse.prevY = mouse.y;
          mouse.x += (mouse.targetX - mouse.x) * 0.25;
          mouse.y += (mouse.targetY - mouse.y) * 0.25;
          mouse.vx = mouse.x - mouse.prevX;
          mouse.vy = mouse.y - mouse.prevY;
        }
      } else {
        mouse.vx *= 0.9;
        mouse.vy *= 0.9;
        if (mouse.x > -9000) {
          mouse.x += (-9999 - mouse.x) * 0.08;
          mouse.y += (-9999 - mouse.y) * 0.08;
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += rip.speed;
        rip.amplitude *= rip.decay;
        if (rip.radius > rip.maxRadius || rip.amplitude < 0.2) {
          ripples.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const mouseNear = mouse.x > -500;
      const mouseActiveInView =
        mouse.active && mouse.x > 0 && mouse.x < width && mouse.y > 0 && mouse.y < height;

      if (mouseActiveInView) {
        const glowGrad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          mouse.radius * 1.3
        );
        const colorWave = Math.sin(time * 0.2);
        const mouseShift = (mouse.x / (width || 1) - 0.5) * 16;
        const hue1 = 196 + colorWave * 18 + mouseShift;
        const hue2 = 228 + colorWave * 20 + mouseShift;

        if (isDarkMode) {
          glowGrad.addColorStop(0, `hsla(${hue1}, 85%, 65%, 0.12)`);
          glowGrad.addColorStop(0.5, `hsla(${hue2}, 75%, 68%, 0.05)`);
          glowGrad.addColorStop(1, "transparent");
        } else {
          glowGrad.addColorStop(0, `hsla(${hue1}, 80%, 48%, 0.08)`);
          glowGrad.addColorStop(0.5, `hsla(${hue2}, 70%, 52%, 0.03)`);
          glowGrad.addColorStop(1, "transparent");
        }
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.radius * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      const stiffness = 0.09;
      const damping = 0.84;
      const hasRipples = ripples.length > 0;

      // 1. Update node positions
      for (let c = 0; c < cols; c++) {
        const col = grid[c];
        for (let r = 0; r < rows; r++) {
          const pt = col[r];

          const wave1 = Math.sin(time * 0.8 + pt.origY * 0.005) * 7;
          const wave2 = Math.cos(time * 0.6 + pt.origX * 0.004) * 7;
          pt.baseX = pt.origX + wave1;
          pt.baseY = pt.origY + wave2;

          let targetX = pt.baseX;
          let targetY = pt.baseY;

          if (mouseNear) {
            const dx = mouse.x - pt.x;
            const dy = mouse.y - pt.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < mouse.radiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = Math.pow(1 - dist / mouse.radius, 1.6);
              const pullAmount = force * mouse.pullStrength;
              targetX += dx * pullAmount + mouse.vx * force * 1.4;
              targetY += dy * pullAmount + mouse.vy * force * 1.4;
            }
          }

          if (hasRipples) {
            for (let i = 0; i < ripples.length; i++) {
              const rip = ripples[i];
              const rdx = pt.x - rip.x;
              const rdy = pt.y - rip.y;
              const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
              const diff = Math.abs(rdist - rip.radius);

              if (diff < 60 && rdist > 0.01) {
                const waveFactor = Math.cos((diff / 60) * (Math.PI / 2));
                const shock = waveFactor * rip.amplitude * (1 - rip.radius / rip.maxRadius);
                const invDist = 1 / rdist;
                targetX += rdx * invDist * shock;
                targetY += rdy * invDist * shock;
              }
            }
          }

          const ax = (targetX - pt.x) * stiffness;
          const ay = (targetY - pt.y) * stiffness;
          pt.vx = (pt.vx + ax) * damping;
          pt.vy = (pt.vy + ay) * damping;
          pt.x += pt.vx;
          pt.y += pt.vy;
        }
      }

      // 2. Draw horizontal jaal lines in a single batched path
      ctx.lineWidth = 1;
      ctx.strokeStyle = isDarkMode
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(100, 116, 139, 0.14)";
      ctx.beginPath();

      for (let r = 0; r < rows; r++) {
        ctx.moveTo(grid[0][r].x, grid[0][r].y);
        for (let c = 1; c < cols; c++) {
          const prev = grid[c - 1][r];
          const curr = grid[c][r];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
        }
        ctx.lineTo(grid[cols - 1][r].x, grid[cols - 1][r].y);
      }

      // 3. Draw vertical jaal lines in the same batched path
      for (let c = 0; c < cols; c++) {
        const col = grid[c];
        ctx.moveTo(col[0].x, col[0].y);
        for (let r = 1; r < rows; r++) {
          const prev = col[r - 1];
          const curr = col[r];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
        }
        ctx.lineTo(col[rows - 1].x, col[rows - 1].y);
      }
      ctx.stroke();

      // 4. Highlight pulled lines near cursor
      if (mouseActiveInView) {
        const lineHue = 196 + Math.sin(time * 0.2) * 18 + (mouse.x / (width || 1) - 0.5) * 16;
        ctx.lineWidth = 1.35;

        for (let c = 0; c < cols - 1; c++) {
          for (let r = 0; r < rows - 1; r++) {
            const p1 = grid[c][r];
            const dx = p1.x - mouse.x;
            const dy = p1.y - mouse.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < mouse.radiusSq) {
              const d1 = Math.sqrt(distSq);
              const tension = Math.pow(1 - d1 / mouse.radius, 1.4);
              const p2 = grid[c + 1][r];
              const p3 = grid[c][r + 1];

              ctx.strokeStyle = isDarkMode
                ? `hsla(${lineHue}, 85%, 62%, ${0.15 + tension * 0.55})`
                : `hsla(${lineHue}, 75%, 48%, ${0.12 + tension * 0.45})`;

              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p3.x, p3.y);
              ctx.stroke();

              if (d1 < mouse.radius * 0.72) {
                const nodeSize = 1.5 + tension * 2;
                ctx.fillStyle = isDarkMode
                  ? `hsla(${lineHue}, 90%, 75%, ${0.4 + tension * 0.6})`
                  : `hsla(${lineHue}, 80%, 45%, ${0.35 + tension * 0.55})`;
                ctx.beginPath();
                ctx.arc(p1.x, p1.y, nodeSize, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }
      }

      animFrameId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (disposed || animFrameId !== null || !isVisible) return;
      lastFrameTime = performance.now();
      animFrameId = requestAnimationFrame(renderFrame);
    };

    // Use viewport coordinates directly for fixed full-screen canvas (ZERO forced reflow!)
    const handlePointerMove = (e: PointerEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      ripples.push({
        x: clientX,
        y: clientY,
        radius: 0,
        maxRadius: Math.max(width, height) * 0.45,
        speed: 8,
        amplitude: 24,
        decay: 0.95,
      });
      if (ripples.length > 4) ripples.shift();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      mouse.targetX = e.touches[0].clientX;
      mouse.targetY = e.touches[0].clientY;
      mouse.active = true;
    };

    const handleTouchEnd = () => {
      mouse.active = false;
    };

    const handleResize = () => {
      if (resizeTimeoutId) clearTimeout(resizeTimeoutId);
      resizeTimeoutId = setTimeout(() => {
        if (!disposed) initGrid();
      }, 150);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        startLoop();
      } else if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    };

    const observer = new MutationObserver(checkDarkMode);

    let booted = false;
    let bootTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanupTriggers = () => {
      window.removeEventListener("pointermove", triggerBoot);
      window.removeEventListener("touchstart", triggerBoot);
      window.removeEventListener("scroll", triggerBoot);
      if (bootTimer) {
        clearTimeout(bootTimer);
        bootTimer = null;
      }
    };

    const boot = () => {
      if (disposed || booted) return;
      booted = true;
      cleanupTriggers();
      checkDarkMode();
      initGrid();
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: true });
      window.addEventListener("touchstart", handleTouchMove, { passive: true });
      window.addEventListener("touchend", handleTouchEnd, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      document.addEventListener("visibilitychange", handleVisibility);
      startLoop();
    };

    function triggerBoot() {
      boot();
    }

    // Boot immediately on first user interaction, or cleanly after initial paint settles
    window.addEventListener("pointermove", triggerBoot, { passive: true, once: true });
    window.addEventListener("touchstart", triggerBoot, { passive: true, once: true });
    window.addEventListener("scroll", triggerBoot, { passive: true, once: true });
    bootTimer = setTimeout(boot, 2600);

    return () => {
      disposed = true;
      cleanupTriggers();
      if (resizeTimeoutId) clearTimeout(resizeTimeoutId);
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchstart", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
