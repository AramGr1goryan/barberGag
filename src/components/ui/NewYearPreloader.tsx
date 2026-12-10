"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Scissors } from "lucide-react";

const PRELOADER_FLAKES = [
  { left: "8%", delay: "0s", duration: "4.2s", size: "w-1.5 h-1.5", opacity: "opacity-60" },
  { left: "18%", delay: "0.7s", duration: "3.6s", size: "w-1 h-1", opacity: "opacity-45" },
  { left: "29%", delay: "0.2s", duration: "4.8s", size: "w-2 h-2", opacity: "opacity-70" },
  { left: "41%", delay: "1.1s", duration: "3.9s", size: "w-1 h-1", opacity: "opacity-50" },
  { left: "54%", delay: "0.4s", duration: "4.5s", size: "w-1.5 h-1.5", opacity: "opacity-65" },
  { left: "66%", delay: "0.9s", duration: "3.7s", size: "w-1 h-1", opacity: "opacity-50" },
  { left: "77%", delay: "0.3s", duration: "4.4s", size: "w-2 h-2", opacity: "opacity-60" },
  { left: "88%", delay: "0.6s", duration: "4.0s", size: "w-1.5 h-1.5", opacity: "opacity-55" },
  { left: "94%", delay: "1.3s", duration: "3.5s", size: "w-1 h-1", opacity: "opacity-45" },
];

export function NewYearPreloader() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");
  const [isExiting, setIsExiting] = useState(false);
  const [isMounted, setIsMounted] = useState(!isAdminRoute);

  useEffect(() => {
    if (isAdminRoute) {
      setIsMounted(false);
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const displayMs = reducedMotion ? 180 : 850;
    const fadeMs = reducedMotion ? 120 : 320;

    let exitTimer: ReturnType<typeof setTimeout>;
    let unmountTimer: ReturnType<typeof setTimeout>;

    const startExit = () => {
      exitTimer = setTimeout(() => {
        setIsExiting(true);
        unmountTimer = setTimeout(() => {
          setIsMounted(false);
        }, fadeMs);
      }, displayMs);
    };

    if (document.readyState === "complete") {
      startExit();
    } else {
      window.addEventListener("load", startExit, { once: true });
      // Safety fallback in case a third-party font/resource delays window.load
      const safetyTimer = setTimeout(startExit, 1300);
      return () => {
        window.removeEventListener("load", startExit);
        clearTimeout(safetyTimer);
        clearTimeout(exitTimer);
        clearTimeout(unmountTimer);
      };
    }

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
    };
  }, [isAdminRoute]);

  if (isAdminRoute || !isMounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0d0d11] overflow-hidden transition-opacity duration-300 ease-out will-change-[opacity] ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Festive ruby & champagne radial glows (zero-blur for smooth mobile GPU) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.14)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full bg-[radial-gradient(circle,rgba(252,211,77,0.11)_0%,transparent_70%)] pointer-events-none" />

      {/* Gentle falling snowflakes inside preloader */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PRELOADER_FLAKES.map((flake, idx) => (
          <span
            key={idx}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
            className={`absolute -top-4 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-[preloaderFall_4s_linear_infinite] ${flake.size} ${flake.opacity}`}
          />
        ))}
      </div>

      {/* Center New Year Crest */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-6">
          {/* Outer spinning champagne-gold ring */}
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-200 border-r-amber-300/35 animate-spin shadow-[0_0_24px_rgba(253,230,138,0.28)]" />
          {/* Inner counter-spinning ruby ring */}
          <div className="absolute inset-2.5 rounded-full border-2 border-transparent border-b-red-400 border-l-red-500/35 animate-[spin_2.2s_linear_infinite_reverse]" />

          {/* Center obsidian-velvet badge with Scissors + Santa Hat */}
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-amber-300/45 bg-gradient-to-br from-[#3b1219] via-[#1b141a] to-[#11131a] flex items-center justify-center text-amber-200 shadow-[0_0_26px_rgba(220,38,38,0.3),inset_0_1px_0_rgba(255,255,255,0.2)]">
            <Scissors className="w-6 h-6 sm:w-7 sm:h-7 transform -rotate-45 drop-shadow-[0_0_10px_rgba(253,230,138,0.5)]" />

            {/* Santa Hat perched on top-right corner */}
            <svg
              viewBox="0 0 40 36"
              className="absolute -top-4 -right-3 w-9 h-9 sm:w-10 sm:h-10 rotate-[14deg] drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] pointer-events-none"
            >
              <defs>
                <linearGradient id="preloaderHatRed" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5a5f" />
                  <stop offset="55%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#881337" />
                </linearGradient>
                <linearGradient id="preloaderHatFur" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
              </defs>
              <path
                d="M7 22C8 11 16 4 27 5C31 5.4 34 7.5 34.5 10.5C32 9.5 29 10.5 28 13C26.5 16.5 28 20 28 22H7Z"
                fill="url(#preloaderHatRed)"
              />
              <path
                d="M11 18C12.5 11.5 17.5 7.5 24.5 7.5"
                stroke="#fca5a5"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.55"
              />
              <rect x="4.5" y="20.5" width="25" height="6.2" rx="3.1" fill="url(#preloaderHatFur)" />
              <circle cx="34.5" cy="11.5" r="3.8" fill="url(#preloaderHatFur)" />
            </svg>
          </div>
        </div>

        {/* Brand Wordmark */}
        <span className="font-display text-lg sm:text-2xl font-bold uppercase tracking-[0.22em] bg-gradient-to-r from-white via-[#fde68a] to-white bg-clip-text text-transparent">
          GAGIK GHAMBARYAN
        </span>

        {/* Festive subtitle */}
        <div className="mt-2 flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-amber-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_#f87171] animate-pulse" />
          <span>Happy New Year</span>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d] animate-pulse" />
        </div>

        {/* Sweeping holiday progress bar */}
        <div className="mt-5 w-44 sm:w-52 h-[2px] rounded-full bg-white/10 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-red-500 via-amber-200 to-sky-200 animate-[shimmer_1.1s_ease-in-out_infinite]" />
        </div>
      </div>

      <style>{`
        @keyframes preloaderFall {
          0% {
            transform: translate3d(0, -10vh, 0);
          }
          50% {
            transform: translate3d(12px, 50vh, 0);
          }
          100% {
            transform: translate3d(-8px, 110vh, 0);
          }
        }
      `}</style>
    </div>
  );
}
