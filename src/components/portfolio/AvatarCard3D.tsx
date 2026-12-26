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

const DEFAULT_PORTRAIT_WEBP = "/harsh-portrait.webp";

export function AvatarCard3D({ imgSrc, cutoutSrc, onError }: AvatarCard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const legacyPaths = new Set([
    "/harsh-avatar-man.png",
    "/harsh-3d-character.png",
    "/harsh-3d-model.png",
    "/harsh-3d-model.webp",
    "/harsh-avatar.jpg",
    "/harsh-avatar.png",
    "/harsh-frame.png",
    "/white-wall-bg.png",
  ]);

  const rawImage =
    imgSrc && !legacyPaths.has(imgSrc)
      ? imgSrc
      : cutoutSrc && !legacyPaths.has(cutoutSrc)
        ? cutoutSrc
        : DEFAULT_PORTRAIT_WEBP;

  const isDefaultPortrait = rawImage === DEFAULT_PORTRAIT_WEBP;

  const applyTilt = (clientX: number, clientY: number) => {
    const rect = rectRef.current;
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rx = (-y * 4).toFixed(2);
      const ry = (x * 4).toFixed(2);
      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }
      if (imgWrapRef.current) {
        imgWrapRef.current.style.transform = `scale(1.04) translate3d(${(x * 5).toFixed(1)}px, ${(y * 5).toFixed(1)}px, 0)`;
      }
      if (glareRef.current) {
        const gx = (50 + x * 30).toFixed(1);
        const gy = (50 + y * 30).toFixed(1);
        glareRef.current.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 38%, transparent 65%)`;
      }
    });
  };

  const resetTilt = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rectRef.current = null;
    setIsHovered(false);
    if (cardRef.current) cardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    if (imgWrapRef.current) imgWrapRef.current.style.transform = "scale(1) translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={containerRef}
      className="border-beam-ring group relative h-full w-full max-w-[380px] sm:max-w-none mx-auto min-h-[205px] xs:min-h-[225px] sm:min-h-[420px] lg:min-h-full rounded-[26px] sm:rounded-[36px] xl:rounded-[42px] p-[2px] sm:p-1 select-none"
      style={{ perspective: 1200 }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        if (containerRef.current) rectRef.current = containerRef.current.getBoundingClientRect();
        setIsHovered(true);
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        applyTilt(e.clientX, e.clientY);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        resetTilt();
      }}
    >
      <div
        ref={cardRef}
        className={`relative z-10 h-full w-full rounded-[24px] sm:rounded-[34px] xl:rounded-[40px] overflow-hidden border bg-[#262b2c] transition-[transform,border-color,box-shadow] duration-300 ease-out ${
          !isHovered ? "animate-float-card" : ""
        } ${
          isHovered
            ? "border-white/35 shadow-[0_25px_60px_rgba(0,0,0,0.45)]"
            : "border-white/10 shadow-[0_18px_46px_rgba(0,0,0,0.45)]"
        }`}
      >
        <div
          ref={imgWrapRef}
          className="relative w-full h-full transition-transform duration-500 ease-out"
        >
          {isDefaultPortrait ? (
            <picture className="block w-full h-full">
              <source
                type="image/webp"
                srcSet="/harsh-portrait-280.webp 280w, /harsh-portrait-480.webp 480w, /harsh-portrait-720.webp 720w, /harsh-portrait.webp 960w"
                sizes="(max-width: 479px) 152px, (max-width: 639px) 180px, (max-width: 1023px) 48vw, 460px"
              />
              <source
                type="image/avif"
                srcSet="/harsh-portrait-280.avif 280w, /harsh-portrait-480.avif 480w, /harsh-portrait-720.avif 720w, /harsh-portrait.avif 960w"
                sizes="(max-width: 479px) 152px, (max-width: 639px) 180px, (max-width: 1023px) 48vw, 460px"
              />
              <img
                src="/harsh-portrait-720.webp"
                alt="Harsh — .NET Developer"
                width={720}
                height={720}
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                draggable={false}
                className="w-full h-full object-cover object-[50%_18%] select-none pointer-events-none"
              />
            </picture>
          ) : (
            <img
              src={rawImage}
              alt="Harsh — .NET Developer"
              width={720}
              height={720}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              onError={onError}
              draggable={false}
              className="w-full h-full object-cover object-[50%_18%] select-none pointer-events-none"
            />
          )}
        </div>

        {/* Subtle bottom studio vignette for crisp depth & framing */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        />

        {/* Subtle specular glare tracking desktop mouse */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300 ${
            isHovered ? "opacity-35" : "opacity-0"
          }`}
        />

        {/* Inner card edge ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[34px] xl:rounded-[40px] ring-1 ring-inset ring-white/10"
        />
      </div>
    </div>
  );
}
