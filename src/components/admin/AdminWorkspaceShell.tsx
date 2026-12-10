"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AdminTopHeader } from "./AdminTopHeader";

export function AdminWorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBarberCalendar = pathname?.includes("/admin/barber-calendar");

  if (isBarberCalendar) {
    return (
      <div className="min-h-[100dvh] bg-[#14161f] text-foreground">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#14161f] text-foreground relative overflow-hidden">
      {/* Main Workspace with sticky top bar */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10 w-full">
        <AdminTopHeader />
        <main className="flex-1 p-4 sm:p-7 lg:p-9 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
