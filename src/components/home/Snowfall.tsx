"use client";

import React, { useEffect, useRef } from "react";

interface SnowfallProps {
  /** Pause the animation loop (e.g. while a full-screen overlay is open). */
  paused?: boolean;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmplitude: number;
  driftFrequency: number;
  phase: number;
  opacity: number;
  soft: boolean;
}

function createFlakeSprite(soft: boolean): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  const dim = soft ? 32 : 16;
  sprite.width = dim;
  sprite.height = dim;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const half = dim / 2;
  if (soft) {
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(244, 248, 255, 1)");
    grad.addColorStop(0.45, "rgba(225, 238, 255, 0.45)");
    grad.addColorStop(1, "rgba(225, 238, 255, 0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, dim, dim);
  } else {
    sctx.fillStyle = "rgba(244, 248, 255, 1)";
    sctx.beginPath();
    sctx.arc(half, half, half - 1, 0, Math.PI * 2);
    sctx.fill();
  }
  return sprite;
}

export function Snowfall({ paused = false, className = "" }: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const crispSprite = createFlakeSprite(false);
    const softSprite = createFlakeSprite(true);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = 0;

    const createFlake = (randomY: boolean): Flake => {
      const layer = Math.random();
      if (layer < 0.6) {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -10,
          size: 2.2 + Math.random() * 2.2,
          speedY: 20 + Math.random() * 20,
          driftAmplitude: 8 + Math.random() * 12,
          driftFrequency: 0.4 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.28 + Math.random() * 0.28,
          soft: false,
        };
      }
      if (layer < 0.9) {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12,
          size: 3.8 + Math.random() * 2.8,
          speedY: 34 + Math.random() * 24,
          driftAmplitude: 14 + Math.random() * 16,
          driftFrequency: 0.5 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.45 + Math.random() * 0.35,
          soft: false,
        };
      }
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18,
        size: 10 + Math.random() * 7,
        speedY: 46 + Math.random() * 28,
        driftAmplitude: 18 + Math.random() * 20,
        driftFrequency: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.32 + Math.random() * 0.28,
        soft: true,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const isMobile = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = isMobile
        ? Math.min(58, Math.max(36, Math.round((width * height) / 7000)))
        : Math.min(115, Math.max(50, Math.round((width * height) / 14500)));

      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (lastTime === 0) {
        lastTime = now;
        return;
      }

      if (pausedRef.current || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const breeze = Math.sin(elapsed * 0.25) * 10;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const sway = Math.cos(elapsed * f.driftFrequency + f.phase) * f.driftAmplitude;
        f.x += (breeze + sway) * dt;

        if (f.x < -20) f.x = width + 20;
        else if (f.x > width + 20) f.x = -20;

        if (f.y > height + 18) {
          flakes[i] = createFlake(false);
          continue;
        }

        const half = f.size / 2;
        ctx.globalAlpha = f.opacity;
        ctx.drawImage(
          f.soft ? softSprite : crispSprite,
          f.x - half,
          f.y - half,
          f.size,
          f.size
        );
      }
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
