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
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftFrequency: number;
  phase: number;
  opacity: number;
  soft: boolean;
}

export function Snowfall({ paused = false, className = "" }: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const createFlake = (randomY: boolean): Flake => {
      const layer = Math.random();
      // 0..0.60 distant fine snow, 0.60..0.90 mid-ground, 0.90..1.0 foreground bokeh
      if (layer < 0.6) {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -10,
          radius: 0.9 + Math.random() * 1.1,
          speedY: 18 + Math.random() * 20,
          driftAmplitude: 8 + Math.random() * 12,
          driftFrequency: 0.4 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.25 + Math.random() * 0.3,
          soft: false,
        };
      }
      if (layer < 0.9) {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -12,
          radius: 1.8 + Math.random() * 1.4,
          speedY: 32 + Math.random() * 26,
          driftAmplitude: 14 + Math.random() * 18,
          driftFrequency: 0.5 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.45 + Math.random() * 0.35,
          soft: false,
        };
      }
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -16,
        radius: 3.2 + Math.random() * 2.2,
        speedY: 45 + Math.random() * 30,
        driftAmplitude: 20 + Math.random() * 22,
        driftFrequency: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.3 + Math.random() * 0.3,
        soft: true,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scale particle count smoothly to viewport area (capped for mobile smoothness)
      const targetCount = Math.min(130, Math.max(45, Math.round((width * height) / 14000)));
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

      if (pausedRef.current || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Gentle global breeze oscillation
      const breeze = Math.sin(elapsed * 0.25) * 10;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        const sway = Math.cos(elapsed * f.driftFrequency + f.phase) * f.driftAmplitude;
        f.x += (breeze + sway) * dt;

        if (f.x < -20) f.x = width + 20;
        else if (f.x > width + 20) f.x = -20;

        if (f.y > height + 16) {
          const reset = createFlake(false);
          flakes[i] = reset;
          continue;
        }

        if (f.soft) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.8);
          grad.addColorStop(0, `rgba(240, 246, 255, ${f.opacity})`);
          grad.addColorStop(0.55, `rgba(225, 238, 255, ${f.opacity * 0.45})`);
          grad.addColorStop(1, "rgba(225, 238, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(244, 248, 255, ${f.opacity})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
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
