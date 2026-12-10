"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TEXTS = {
  hy: {
    badge: "Համակարգային ծանուցում",
    title: "Ինչ-որ բան այն չէ",
    desc: "Էջը բեռնելիս տեղի ունեցավ անսպասելի սխալ։ Փորձեք թարմացնել կամ վերադառնալ գլխավոր էջ։",
    retry: "Կրկնել",
    home: "Գլխավոր",
  },
  ru: {
    badge: "Системное уведомление",
    title: "Что-то пошло не так",
    desc: "Произошла непредвиденная ошибка при загрузке страницы. Пожалуйста, попробуйте обновить или вернитесь на главную.",
    retry: "Повторить",
    home: "На главную",
  },
  en: {
    badge: "System Notice",
    title: "Something went wrong",
    desc: "An unexpected error occurred while loading the page. Please try again or return to the home page.",
    retry: "Try Again",
    home: "Home",
  },
} as const;

type SupportedLocale = keyof typeof TEXTS;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const [locale, setLocale] = useState<SupportedLocale>("hy");

  useEffect(() => {
    console.error("[Next.js App Error]:", error);
  }, [error]);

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
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#181a24]/90 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-mono tracking-widest text-rose-300 uppercase font-semibold">
            {t.badge}
          </span>
          <h2 className="font-display text-2xl font-bold text-white uppercase tracking-wider">
            {t.title}
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {t.desc}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <button
            onClick={() => reset()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold tracking-wider uppercase transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.retry}</span>
          </button>

          <Link
            href={`/${locale}`}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300 hover:text-white text-xs font-semibold tracking-wider uppercase transition-all"
          >
            <Home className="w-3.5 h-3.5" />
            <span>{t.home}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
