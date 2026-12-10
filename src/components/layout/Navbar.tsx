"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Locale } from "@/i18n/config";
import { Button } from "@/components/ui/Button";
import { Menu, X, Scissors, User as UserIcon, UserPlus, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface NavbarProps {
  locale: Locale;
  dict: {
    booking: string;
    about: string;
    portfolio: string;
    contact: string;
    login: string;
    signup: string;
    profile: string;
    admin: string;
    logout: string;
  };
  user?: { name: string; role: string } | null;
}

export function Navbar({ locale, dict, user }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const searchParams = useSearchParams();
  const isBooking = pathname === `/${locale}` && searchParams.get("book") === "true";

  const navLinks = [
    { href: `/${locale}?book=true`, label: dict.booking },
    { href: `/${locale}/contact`, label: dict.contact },
    { href: `/${locale}/privacy`, label: locale === "ru" ? "Конфиденциальность" : locale === "hy" ? "Գաղտնիություն" : "Privacy" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-background/90 backdrop-blur-md border-b border-border/80 py-3.5 shadow-2xl"
          : "bg-gradient-to-b from-background/90 via-background/40 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
        {/* Brand Logo — Festive New Year Edition */}
        <Link
          href={`/${locale}`}
          className="relative inline-flex items-center min-w-0 shrink gap-2.5 sm:gap-4 px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-2xl bg-gradient-to-r from-[#2c1015]/85 via-[#1c161d]/85 to-[#141a24]/85 border border-amber-300/25 shadow-[0_6px_26px_rgba(220,38,38,0.16),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-amber-300/45 hover:shadow-[0_6px_30px_rgba(220,38,38,0.26)] transition-all duration-300 group focus:outline-none"
        >
          {/* Subtle top frost & warm fairy-light dots */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 -top-[1px] h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 right-4 sm:right-6 flex items-center gap-2 sm:gap-3"
          >
            <span className="w-1 h-1 rounded-full bg-amber-300 shadow-[0_0_6px_#fcd34d] animate-pulse" />
            <span className="w-1 h-1 rounded-full bg-red-400 shadow-[0_0_6px_#f87171] animate-pulse" style={{ animationDelay: "0.6s" }} />
            <span className="w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_6px_#bae6fd] animate-pulse" style={{ animationDelay: "1.2s" }} />
          </span>

          {/* Scissors Crest with Santa Hat on right corner */}
          <div className="relative w-7 h-7 sm:w-9 sm:h-9 shrink-0">
            <div className="relative w-full h-full rounded-xl overflow-hidden border border-red-400/45 bg-gradient-to-br from-[#3b1219] via-[#1c1419] to-[#11131a] flex items-center justify-center text-amber-200 shadow-[0_0_16px_rgba(220,38,38,0.25),inset_0_1px_0_rgba(255,255,255,0.18)] group-hover:border-amber-300/70 transition-colors">
              {/* Tiny inner snow speckles */}
              <span aria-hidden="true" className="absolute top-1.5 left-1.5 w-1 h-1 rounded-full bg-white/70" />
              <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 w-0.5 h-0.5 rounded-full bg-white/50" />
              <Scissors className="w-3.5 h-3.5 sm:w-4 sm:h-4 transform -rotate-45 relative z-10 drop-shadow-[0_0_8px_rgba(253,230,138,0.45)]" />
            </div>

            {/* Santa Hat SVG perched on top-right corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 40 36"
              className="absolute -top-3 -right-2 sm:-top-3.5 sm:-right-2.5 w-6 h-6 sm:w-8 sm:h-8 rotate-[14deg] drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)] pointer-events-none z-20 transition-transform duration-300 group-hover:rotate-[8deg] group-hover:scale-105"
            >
              <defs>
                <linearGradient id="santaHatRed" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5a5f" />
                  <stop offset="55%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#881337" />
                </linearGradient>
                <linearGradient id="santaHatFur" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
              </defs>
              {/* Red hat body */}
              <path
                d="M7 22C8 11 16 4 27 5C31 5.4 34 7.5 34.5 10.5C32 9.5 29 10.5 28 13C26.5 16.5 28 20 28 22H7Z"
                fill="url(#santaHatRed)"
              />
              {/* Subtle highlight on hat fold */}
              <path
                d="M11 18C12.5 11.5 17.5 7.5 24.5 7.5"
                stroke="#fca5a5"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.55"
              />
              {/* Fluffy white fur brim */}
              <rect
                x="4.5"
                y="20.5"
                width="25"
                height="6.2"
                rx="3.1"
                fill="url(#santaHatFur)"
              />
              {/* Fluffy pom-pom */}
              <circle cx="34.5" cy="11.5" r="3.8" fill="url(#santaHatFur)" />
            </svg>
          </div>

          {/* Brand Wordmark */}
          <span className="font-display tracking-[0.06em] min-[390px]:tracking-[0.1em] sm:tracking-[0.2em] text-[10.5px] min-[390px]:text-[11.5px] sm:text-base font-bold bg-gradient-to-r from-white via-[#fde68a] to-white bg-clip-text text-transparent group-hover:from-[#fde68a] group-hover:via-white group-hover:to-[#fde68a] transition-all duration-300 uppercase whitespace-nowrap truncate">
            GAGIK GHAMBARYAN
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs uppercase tracking-widest transition-colors font-medium ${
                  isActive ? "text-accent border-b border-accent pb-1" : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA / Language / User */}
        <div className="hidden md:flex items-center space-x-5">
          <div className="flex items-center space-x-2">
            <LanguageSwitcher currentLocale={locale} />
            <Link
              href={`/${locale}/shop`}
              className="p-2 rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl text-muted-foreground hover:text-accent hover:border-accent/30 transition-all duration-200 shadow-[0_2px_15px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)]"
              aria-label="Shop"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
            </Link>
          </div>

          {user ? (
            <Link
              href={user.role === "ADMIN" ? "/admin" : `/${locale}/profile`}
              className="flex items-center space-x-2 text-xs uppercase tracking-wider text-muted hover:text-accent transition-colors"
            >
              <UserIcon className="w-4 h-4 text-accent" />
              <span className="max-w-[120px] truncate">{user.name}</span>
            </Link>
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="text-xs uppercase tracking-widest text-muted hover:text-foreground transition-colors"
              >
                {dict.login}
              </Link>
              <Link href={`/${locale}/signup`}>
                <Button size="sm" variant="outline" className="gap-1.5 border-accent/50 text-accent hover:bg-accent/10">
                  <UserPlus className="w-3.5 h-3.5" />
                  {dict.signup}
                </Button>
              </Link>
            </>
          )}

          <Link href={`/${locale}?book=true`}>
            <Button size="sm" variant="primary">
              {dict.booking}
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <LanguageSwitcher currentLocale={locale} />
          <Link
            href={`/${locale}/shop`}
            className="p-1.5 sm:p-2 rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl text-muted-foreground hover:text-accent hover:border-accent/30 transition-all duration-200 shadow-[0_2px_15px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)]"
            aria-label="Shop"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 text-foreground hover:text-accent transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-surface px-6 py-8 space-y-6"
          >
            <nav className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm uppercase tracking-widest text-foreground hover:text-accent font-medium transition-colors"
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-4 border-t border-border flex flex-col space-y-3">
                {user ? (
                  <Link
                    href={user.role === "ADMIN" ? "/admin" : `/${locale}/profile`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center space-x-2 text-sm text-accent uppercase tracking-wider"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>{user.name} ({dict.profile})</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href={`/${locale}/login`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-sm uppercase tracking-widest text-muted hover:text-foreground"
                    >
                      {dict.login}
                    </Link>
                    <Link
                      href={`/${locale}/signup`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Button variant="outline" className="w-full py-2.5 gap-2 border-accent/50 text-accent hover:bg-accent/10">
                        <UserPlus className="w-4 h-4" />
                        {dict.signup}
                      </Button>
                    </Link>
                  </>
                )}

                <Link href={`/${locale}?book=true`} onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full py-3" variant="primary">
                    {dict.booking}
                  </Button>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
