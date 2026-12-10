import React from "react";
import Script from "next/script";
import { cookies } from "next/headers";
import { authService } from "@/services/auth.service";
import { AdminI18nProvider } from "@/context/AdminI18nContext";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { AdminLocale, DEFAULT_ADMIN_LOCALE } from "@/i18n/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get("admin_locale")?.value as AdminLocale;
  const initialLocale: AdminLocale =
    savedLocale === "hy" || savedLocale === "ru" || savedLocale === "en"
      ? savedLocale
      : DEFAULT_ADMIN_LOCALE;

  const session = await authService.getSession();

  // If unauthenticated (e.g. login page), render cleanly without admin navigation
  if (!session || session.role !== "ADMIN") {
    return (
      <AdminI18nProvider initialLocale={initialLocale}>
        <div className="min-h-screen bg-background text-foreground">
          {children}
        </div>
      </AdminI18nProvider>
    );
  }

  return (
    <AdminI18nProvider initialLocale={initialLocale}>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
      />
      <AdminWorkspaceShell>{children}</AdminWorkspaceShell>
    </AdminI18nProvider>
  );
}
