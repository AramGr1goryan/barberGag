"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scissors, Home } from "lucide-react";

const TEXTS = {
  hy: {
    badge: "404 • Էջը չի գտնվել",
    title: "Էջը չի գտնվել",
    desc: "Հարցված էջը գոյություն չունի կամ տեղափոխվել է։ Անցեք գլխավոր էջ՝ վարպետի մոտ առցանց գրանցվելու համար։",
    homeBtn: "Գլխավոր էջ",
  },
  ru: {
    badge: "404 • Страница не найдена",
    title: "Страница не найдена",
    desc: "Запрошенная страница не существует или была перемещена. Перейдите на главную страницу для онлайн-записи к мастеру.",
    homeBtn: "На главную страницу",
  },
  en: {
    badge: "404 • Not Found",
    title: "Page Not Found",
    desc: "The requested page does not exist or has been moved. Return to the home page to book your appointment online.",
    homeBtn: "Back to Home",
  },
} as const;

type SupportedLocale = keyof typeof TEXTS;

export default function NotFound() {
  const pathname = usePathname();
  const [locale, setLocale] = useState<SupportedLocale>("hy");

  useEffect(() => {
    const seg = pathname?.split("/").filter(Boolean)[0];
    if (seg === "ru" || seg === "en" || seg === "hy") {
      setLocale(seg);
      return;
    }
    const match = document.cookie.match(/(?:^|;\s*)barber_locale=(hy|ru|en)/);
    if (match?.[1]) {
      setLocale(match[1] as SupportedLocale);
    }
  }, [pathname]);

  const t = TEXTS[locale];

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#16161a]/80 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-accent">
          <Scissors className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[12px] font-mono tracking-widest text-accent uppercase font-semibold">
            {t.badge}
          </span>
          <h1 className="font-display text-3xl font-bold text-white uppercase tracking-wider">
            {t.title}
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {t.desc}
          </p>
        </div>

        <div className="pt-2 flex justify-center">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-lg"
          >
            <Home className="w-4 h-4 text-accent" />
            <span>{t.homeBtn}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
