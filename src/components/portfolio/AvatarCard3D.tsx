"use client";

import { useState, useRef } from "react";

interface AvatarCard3DProps {
  imgSrc: string;
  cutoutSrc?: string;
  onError?: () => void;
  badgeText?: string;
  badgeColor?: string;
  shouldPulse?: boolean;
  currentColor?: { ping: string; solid: string };
}

const DEFAULT_MODEL_WEBP = "/harsh-3d-model.webp";

export function AvatarCard3D({ imgSrc, cutoutSrc, onError }: AvatarCard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const legacyPaths = new Set([
    "/harsh-avatar-man.png",
    "/harsh-3d-character.png",
    "/harsh-3d-model.png",
    "/harsh-avatar.jpg",
    "/harsh-avatar.png",
    "/harsh-frame.png",
    "/white-wall-bg.png",
  ]);

  const rawImage =
    cutoutSrc && !legacyPaths.has(cutoutSrc)
      ? cutoutSrc
      : imgSrc && !legacyPaths.has(imgSrc)
        ? imgSrc
        : DEFAULT_MODEL_WEBP;

  const isDefaultModel = rawImage === DEFAULT_MODEL_WEBP || rawImage === "/harsh-3d-model.png";

  const applyTilt = (clientX: number, clientY: number) => {
    const rect = rectRef.current;
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rx = (-y * 4.5).toFixed(2);
      const ry = (x * 4.5).toFixed(2);
      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }
      if (charRef.current) {
        charRef.current.style.transform = `translate3d(${(x * 6).toFixed(1)}px, ${(y * 6).toFixed(1)}px, 0)`;
      }
      if (glareRef.current) {
        const gx = (50 + x * 30).toFixed(1);
        const gy = (50 + y * 30).toFixed(1);
        glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.04) 35%, transparent 65%)`;
      }
    });
  };

  const resetTilt = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rectRef.current = null;
    setIsHovered(false);
    if (cardRef.current) cardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    if (charRef.current) charRef.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={containerRef}
      className="group relative h-full w-full max-w-[380px] sm:max-w-none mx-auto min-h-[200px] xs:min-h-[230px] sm:min-h-[480px] lg:min-h-full rounded-[26px] sm:rounded-[36px] xl:rounded-[42px] p-1 sm:p-1.5 select-none"
      style={{ perspective: 1200 }}
      onMouseEnter={() => {
        if (containerRef.current) rectRef.current = containerRef.current.getBoundingClientRect();
        setIsHovered(true);
      }}
      onMouseMove={(e) => applyTilt(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchStart={(e) => {
        if (containerRef.current) rectRef.current = containerRef.current.getBoundingClientRect();
        setIsHovered(true);
        if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={resetTilt}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[26px] sm:rounded-[36px] xl:rounded-[42px] opacity-40 group-hover:opacity-75 transition-opacity duration-500"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.45) 0%, transparent 35%, transparent 65%, rgba(255,255,255,0.25) 100%)",
        }}
      />

      <div
        ref={cardRef}
        className={`relative h-full w-full rounded-[24px] sm:rounded-[34px] xl:rounded-[40px] overflow-hidden border flex items-center justify-center p-1.5 sm:p-4 transition-[transform,border-color,box-shadow] duration-300 ease-out ${
          isHovered
            ? "bg-gradient-to-b from-[#0a0c12]/90 via-[#050609]/85 to-[#020305]/90 border-white/35 shadow-[0_25px_60px_rgba(0,0,0,0.45)]"
            : "bg-gradient-to-b from-[#0a0c12] via-[#050609] to-[#020305] border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 50%, transparent 75%)",
          }}
        />

        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <div
            ref={charRef}
            className="relative w-full h-full max-w-[440px] max-h-[580px] flex items-center justify-center transition-transform duration-300 ease-out"
          >
            {isDefaultModel ? (
              <picture className="relative z-10 w-full h-full flex items-center justify-center">
                <source
                  type="image/avif"
                  srcSet="/harsh-3d-model-220.avif 220w, /harsh-3d-model-380.avif 380w, /harsh-3d-model-520.avif 520w, /harsh-3d-model.avif 880w"
                  sizes="(max-width: 479px) 103px, (max-width: 639px) 145px, (max-width: 1023px) 380px, 364px"
                />
                <source
                  type="image/webp"
                  srcSet="/harsh-3d-model-220.webp 220w, /harsh-3d-model-380.webp 380w, /harsh-3d-model-520.webp 520w, /harsh-3d-model.webp 880w"
                  sizes="(max-width: 479px) 103px, (max-width: 639px) 145px, (max-width: 1023px) 380px, 364px"
                />
                <img
                  src="/harsh-3d-model-520.webp"
                  alt="Harsh — 3D .NET Developer Illustration"
                  width={364}
                  height={429}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-contain object-center select-none pointer-events-none"
                />
              </picture>
            ) : (
              <img
                src={rawImage}
                alt="Harsh — 3D .NET Developer Illustration"
                width={364}
                height={429}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                onError={onError}
                draggable={false}
                className="relative z-10 w-full h-full object-contain object-center select-none pointer-events-none"
              />
            )}
          </div>
        </div>

        <div
          ref={glareRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300 ${
            isHovered ? "opacity-35" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-[26px] border border-white/10 ring-1 ring-inset ring-white/5"
        />
      </div>
    </div>
  );
}
