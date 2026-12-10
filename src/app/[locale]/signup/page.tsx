"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/context";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Scissors } from "lucide-react";

export default function SignupPage() {
  const { t } = useTranslation();
  const params = useParams();
  const router = useRouter();
  const locale = (params?.locale as string) || "hy";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email: email || undefined, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }

      router.push(`/${locale}/profile`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration error");
    } finally {
      setIsLoading(false);
    }
  };

  const subtitle =
    locale === "ru"
      ? "Создайте личный профиль для быстрой онлайн-записи"
      : locale === "en"
      ? "Create your personal account for faster online booking"
      : "Ստեղծեք Ձեր անձնական հաշիվը արագ ամրագրումների համար";

  const namePlaceholder =
    locale === "ru"
      ? "Арам Саргсян"
      : locale === "en"
      ? "Aram Sargsyan"
      : "Արամ Սարգսյան";

  const emailLabel =
    locale === "ru"
      ? "Эл. почта (необязательно)"
      : locale === "en"
      ? "Email (optional)"
      : "Էլ. հասցե (Email - ոչ պարտադիր)";

  return (
    <div className="min-h-[calc(100dvh-5rem)] flex items-center justify-center px-4 py-8 sm:py-12 bg-background relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[420px] h-[320px] bg-accent/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[360px] h-[300px] bg-accent/5 rounded-full blur-[130px] pointer-events-none -z-10" />

      <div className="w-full max-w-md bg-[#181b26]/85 border border-white/[0.12] rounded-3xl p-7 sm:p-10 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-7 relative">
        <div className="text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl border border-accent/35 bg-accent/15 flex items-center justify-center text-accent mx-auto shadow-[0_0_20px_rgba(197,168,128,0.2)]">
            <Scissors className="w-5 h-5 transform -rotate-45" />
          </div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wider text-foreground">
            {t("auth.signupTitle")}
          </h1>
          <p className="text-xs text-muted leading-relaxed">
            {subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("auth.name")}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={namePlaceholder}
          />

          <Input
            label={t("auth.phone")}
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+374 91 000000"
          />

          <Input
            label={emailLabel}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@example.com"
          />

          <Input
            label={t("auth.password")}
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 backdrop-blur-md">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full py-3.5 text-xs mt-2 font-bold tracking-widest"
            isLoading={isLoading}
          >
            {t("auth.signupBtn")}
          </Button>
        </form>

        <div className="text-center pt-3 border-t border-white/[0.08]">
          <span className="text-xs text-muted">{t("auth.hasAccount")} </span>
          <Link
            href={`/${locale}/login`}
            className="text-xs text-accent font-semibold hover:underline"
          >
            {t("auth.loginBtn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
