"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useAdminI18n } from "@/context/AdminI18nContext";
import { ADMIN_LOCALES, ADMIN_LOCALE_LABELS } from "@/i18n/admin";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  ConfirmSheet,
  DayActionsSheet,
  OpenHourSheet,
  BlockRangeSheet,
} from "./barber-calendar/BarberCalendarSheets";
import {
  formatCurrency,
  getCurrentYerevanDateString,
  getCurrentYerevanTimeString,
} from "@/lib/timezone";
import {
  initTelegramMiniApp,
  tgHapticImpact,
  tgHapticNotification,
  tgHapticSelection,
} from "@/lib/telegram-webapp";
import {
  Plus,
  Check,
  X,
  ArrowLeft,
  Sunrise,
  Sun,
  Moon,
  Trash2,
  ChevronDown,
  ChevronUp,
  Coffee,
  AlertTriangle,
  RefreshCw,
  Calendar,
  MoreHorizontal,
  Phone,
  Copy,
  Clock,
  List,
  GanttChart,
  Lock,
  Sparkles,
  Pencil,
  StickyNote,
} from "lucide-react";
import { motion, useAnimation, useDragControls } from "framer-motion";
import Link from "next/link";

const BREAK_TIME_OPTIONS = Array.from({ length: 55 }, (_, i) => {
  const totalMin = 10 * 60 + i * 15; // 10:00 to 23:30
  const h = Math.floor(totalMin / 60).toString().padStart(2, "0");
  const m = (totalMin % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
});

function addMinutesToTime(timeStr: string, addMin: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m + addMin;
  const endH = Math.floor(total / 60).toString().padStart(2, "0");
  const endM = (total % 60).toString().padStart(2, "0");
  return `${endH}:${endM}`;
}

function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function getDateLocaleTag(locale: string): string {
  if (locale === "ru") return "ru-RU";
  if (locale === "hy") return "hy-AM";
  return "en-US";
}

function formatDurationShort(mins: number, locale: string): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (locale === "ru") {
    if (h > 0 && m > 0) return `${h} ч ${m} мин`;
    if (h > 0) return `${h} ч`;
    return `${m} мин`;
  }
  if (locale === "hy") {
    if (h > 0 && m > 0) return `${h} ժ ${m} ր`;
    if (h > 0) return `${h} ժ`;
    return `${m} ր`;
  }
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

interface SwipeBookingProps {
  task: any;
  isDone: boolean;
  isLiveNow?: boolean;
  isNextUp?: boolean;
  locale: string;
  onToggleTask: (task: any) => void;
  onRequestDelete: (task: any) => void;
  onEdit: (task: any) => void;
  onCopyPhone: (phone: string) => void;
}

function SwipeBooking({
  task,
  isDone,
  isLiveNow = false,
  isNextUp = false,
  locale,
  onToggleTask,
  onRequestDelete,
  onEdit,
  onCopyPhone,
}: SwipeBookingProps) {
  const controls = useAnimation();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleDrag = (_e: any, info: any) => {
    if (info.offset.x < -130) {
      setIsDeleting(true);
    } else {
      setIsDeleting(false);
    }
  };

  const handleDragEnd = async (_e: any, info: any) => {
    if (info.offset.x < -130) {
      tgHapticNotification("warning");
      controls.start({ x: 0 });
      setIsOpen(false);
      onRequestDelete(task);
    } else if (info.offset.x < -48 || (isOpen && info.offset.x < 0)) {
      tgHapticImpact("light");
      controls.start({ x: -80 });
      setIsOpen(true);
    } else {
      controls.start({ x: 0 });
      setIsOpen(false);
    }
    setIsDeleting(false);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    tgHapticNotification("warning");
    controls.start({ x: 0 });
    setIsOpen(false);
    onRequestDelete(task);
  };

  const displayPhone =
    task.guestRealPhone ||
    (task.guestPhone && task.guestPhone !== "—" ? task.guestPhone : "");
  const hasSecondaryPhone =
    Boolean(task.guestRealPhone) &&
    Boolean(task.guestPhone) &&
    !task.guestPhone.startsWith("—") &&
    task.guestPhone !== task.guestRealPhone;

  const priceFormatted =
    typeof task.totalPriceMinorUnits === "number" && task.totalPriceMinorUnits > 0
      ? formatCurrency(task.totalPriceMinorUnits, locale)
      : null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border group bg-zinc-900 ${isLiveNow
          ? "border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.12)]"
          : isNextUp
            ? "border-accent/45"
            : "border-white/10"
        }`}
    >
      {/* Revealed swipe-delete background */}
      <div
        className="absolute inset-y-0 right-0 flex items-center justify-end pr-6 text-white font-bold w-1/2 h-full bg-red-600 cursor-pointer"
        onClick={handleDeleteClick}
      >
        <div className="flex items-center gap-1.5">
          <Trash2
            className={`w-5 h-5 ${isDeleting
                ? "animate-pulse scale-125 transition-transform"
                : "transition-transform"
              }`}
          />
        </div>
      </div>

      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -160, right: 0 }}
        dragElastic={{ left: 0.2, right: 0 }}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        animate={controls}
        className={`relative z-10 w-full flex items-start justify-between p-3 sm:p-3.5 transition-colors cursor-pointer touch-pan-y ${isDone
            ? "bg-[#14241c]"
            : isLiveNow
              ? "bg-[#1a252c]"
              : "bg-[#1d202c]"
          }`}
        onClick={() => {
          if (!isOpen) {
            tgHapticSelection();
            onEdit(task);
          } else {
            controls.start({ x: 0 });
            setIsOpen(false);
          }
        }}
      >
        <div className="flex items-start gap-1.5 w-full">
          {/* 44x44 minimum mobile touch target for completion toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleTask(task);
            }}
            aria-label={isDone ? "Mark pending" : "Mark completed"}
            className="shrink-0 w-11 h-11 -ml-1.5 -mt-1 flex items-center justify-center rounded-xl active:scale-95 transition-transform"
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ${isDone
                  ? "bg-emerald-500 border-emerald-500 text-black"
                  : "border-white/30 bg-white/[0.03]"
                }`}
            >
              <Check className={`w-4 h-4 ${isDone ? "opacity-100" : "opacity-30"}`} />
            </span>
          </button>

          <div className="min-w-0 flex-1 pt-0.5">
            {/* Top meta row: Time + Live Badge + Price */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <span className="text-xs font-mono font-bold text-accent shrink-0">
                  {task.startTime}–{task.endTime}
                </span>
                {task.totalDurationMinutes ? (
                  <span className="text-[10px] font-mono text-zinc-400">
                    ({task.totalDurationMinutes}{" "}
                    {locale === "ru" ? "м" : locale === "hy" ? "ր" : "m"})
                  </span>
                ) : null}
                {isLiveNow && !isDone && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {locale === "ru" ? "Сейчас" : locale === "hy" ? "Հիմա" : "Now"}
                  </span>
                )}
                {isNextUp && !isLiveNow && !isDone && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 text-[10px] font-bold uppercase tracking-wider">
                    {locale === "ru" ? "Следующий" : locale === "hy" ? "Հաջորդը" : "Next"}
                  </span>
                )}
              </div>

              {priceFormatted && (
                <span
                  className={`text-xs font-mono font-bold shrink-0 px-2 py-0.5 rounded-lg ${isDone
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-white/[0.06] text-white"
                    }`}
                >
                  {priceFormatted}
                </span>
              )}
            </div>

            {/* Client Name */}
            <div
              className={`text-[16px] font-bold truncate mt-0.5 ${isDone ? "line-through text-zinc-400" : "text-white"
                }`}
            >
              {task.guestName}
            </div>

            {/* Services */}
            {task.items && task.items.length > 0 && (
              <div
                className={`text-xs sm:text-sm font-medium truncate mt-0.5 ${isDone ? "text-emerald-400/70" : "text-zinc-200"
                  }`}
              >
                ✂ {task.items.map((i: any) => i.nameSnapshot).join(" + ")}
              </div>
            )}

            {/* Phone pill + Copy */}
            {displayPhone && (
              <div
                className="mt-2 flex items-center gap-1.5 flex-wrap"
                onClick={(e) => e.stopPropagation()}
              >
                <a
                  href={`tel:${displayPhone}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/25 text-accent text-xs font-mono font-medium transition-colors"
                >
                  <Phone className="w-3 h-3" />
                  <span>{displayPhone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onCopyPhone(displayPhone)}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
                  aria-label="Copy phone"
                >
                  <Copy className="w-3 h-3" />
                </button>
                {hasSecondaryPhone && (
                  <span className="text-[11px] font-mono text-zinc-400 truncate max-w-[160px]">
                    {task.guestPhone}
                  </span>
                )}
              </div>
            )}

            {/* Notes */}
            {task.notes && (
              <div className="text-xs text-zinc-300 mt-2 bg-white/[0.04] rounded-xl px-2.5 py-1.5 leading-snug border border-white/10 whitespace-pre-wrap">
                📝 {task.notes}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function DayContentSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="p-3.5 rounded-2xl bg-[#1d202c]/70 border border-white/10 flex items-start gap-3"
        >
          <Skeleton className="w-7 h-7 shrink-0 mt-1" rounded="lg" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-24" rounded="md" />
              <Skeleton className="h-4 w-16" rounded="md" />
            </div>
            <Skeleton className="h-4 w-40" rounded="md" />
            <Skeleton className="h-3 w-28" rounded="md" />
          </div>
        </div>
      ))}
      <div className="pt-2 border-t border-white/10">
        <Skeleton className="h-3.5 w-32 mb-3" rounded="md" />
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" rounded="lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function BarberCalendarManager() {
  const { t, locale, setLocale } = useAdminI18n();
  const toast = useToast();

  const todayStr = getCurrentYerevanDateString();
  const [nowYerevanTime, setNowYerevanTime] = useState<string>(() =>
    getCurrentYerevanTimeString()
  );
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const hasFetchedFullDays = useRef(false);
  const lastFetchAtRef = useRef<number>(0);
  const loadedDateRef = useRef<string | null>(null);
  const dayStripRef = useRef<HTMLDivElement>(null);
  const hasScrolledToInitialDay = useRef(false);
  const dateJumpInputRef = useRef<HTMLInputElement>(null);

  const [openDays, setOpenDays] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [recentClients, setRecentClients] = useState<{ name: string; phone: string }[]>([]);
  const [dayBookings, setDayBookings] = useState<any[]>([]);
  const [daySlots, setDaySlots] = useState<any[]>([]);
  const [isDayOpen, setIsDayOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);

  // View controls
  const [viewMode, setViewMode] = useState<"schedule" | "timeline">("schedule");
  const [isBreakExpanded, setIsBreakExpanded] = useState(false);
  const [showCompletedOnToday, setShowCompletedOnToday] = useState(false);
  const [showPastSlotsToday, setShowPastSlotsToday] = useState(false);

  // Manual Booking Bottom Sheet state
  const [isManualBookingOpen, setIsManualBookingOpen] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("+374 ");
  const [bookingNotes, setBookingNotes] = useState("");
  const [customServiceName, setCustomServiceName] = useState("");
  const [customServicePrice, setCustomServicePrice] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingDuration, setBookingDuration] = useState(0);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [isCustomService, setIsCustomService] = useState(false);
  const [servicePriceInput, setServicePriceInput] = useState("0");
  const [isDateTimeExpanded, setIsDateTimeExpanded] = useState(false);
  const [openedFromSpecificSlot, setOpenedFromSpecificSlot] = useState(false);
  const [isPriceEditorOpen, setIsPriceEditorOpen] = useState(false);
  const [isNotesEditorOpen, setIsNotesEditorOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const sheetDragControls = useDragControls();

  // Bottom sheets state
  const [isActionsSheetOpen, setIsActionsSheetOpen] = useState(false);
  const [isOpenHourSheetOpen, setIsOpenHourSheetOpen] = useState(false);
  const [isBlockRangeSheetOpen, setIsBlockRangeSheetOpen] = useState(false);
  const [isSlotActionLoading, setIsSlotActionLoading] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    type: "booking" | "slot";
    id: string;
    title: string;
    description: string;
    slots?: any[];
  } | null>(null);
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  // Break state
  const [breakTime, setBreakTime] = useState<string>("12:00");
  const [globalBreakTime, setGlobalBreakTime] = useState<string>("12:00");
  const [dayBreakTime, setDayBreakTime] = useState<string>("12:00");
  const [isDayBreakOverride, setIsDayBreakOverride] = useState<boolean>(false);
  const [isSavingBreak, setIsSavingBreak] = useState<boolean>(false);
  const lastBreakSyncDate = useRef<string>("");
  const [breakConflictInfo, setBreakConflictInfo] = useState<{
    scope: "single" | "fromDate";
    isReset?: boolean;
    breakStartTime: string;
    breakEndTime: string;
    conflicts: { date: string; guestName: string; startTime: string; endTime: string }[];
    conflictingDates: string[];
  } | null>(null);

  // Init Telegram Mini App on mount + live clock for "Now/Next" badges
  useEffect(() => {
    initTelegramMiniApp();
    const timer = setInterval(() => {
      setNowYerevanTime(getCurrentYerevanTimeString());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = useCallback(
    async (date: string, forceFull = false, silent = false) => {
      if (!silent) {
        if (loadedDateRef.current !== date) {
          setIsLoading(true);
        } else {
          setIsRefreshing(true);
        }
      } else {
        setIsRefreshing(true);
      }

      try {
        const isLite = hasFetchedFullDays.current && !forceFull;
        const res = await fetch(
          `/api/admin/barber-calendar?date=${date}${isLite ? "&lite=true" : ""}&_t=${Date.now()}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("");
        const data = await res.json();

        if (data.breakStartTime) {
          setGlobalBreakTime(data.breakStartTime);
        }
        setIsDayBreakOverride(Boolean(data.isDayBreakOverride));

        const effectiveBreak = data.dayBreakStartTime || data.breakStartTime;
        if (effectiveBreak) {
          setDayBreakTime(effectiveBreak);
          if (forceFull || lastBreakSyncDate.current !== date) {
            setBreakTime(effectiveBreak);
            lastBreakSyncDate.current = date;
          }
        }

        if (Array.isArray(data.openDays) && data.openDays.length > 0) {
          setOpenDays(data.openDays);
          hasFetchedFullDays.current = true;
        }
        if (Array.isArray(data.services) && data.services.length > 0) {
          setServices(data.services);
        }
        if (Array.isArray(data.recentClients)) {
          setRecentClients(data.recentClients);
        }

        if (data.selectedDayDetails) {
          setDayBookings(data.selectedDayDetails.bookings || []);
          setDaySlots(data.selectedDayDetails.slots || []);
          setIsDayOpen(Boolean(data.selectedDayDetails.isOpen));
          loadedDateRef.current = date;
          setLoadedDate(date);
        }
        lastFetchAtRef.current = Date.now();
      } catch {
        // ignore network hiccup
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate, fetchData]);

  // Auto-refresh when returning to Telegram Mini App / tab
  useEffect(() => {
    const refreshIfStale = () => {
      if (document.visibilityState === "visible") {
        const elapsed = Date.now() - lastFetchAtRef.current;
        if (elapsed > 8000) {
          fetchData(selectedDate, true, true);
        }
      }
    };
    document.addEventListener("visibilitychange", refreshIfStale);
    window.addEventListener("focus", refreshIfStale);
    return () => {
      document.removeEventListener("visibilitychange", refreshIfStale);
      window.removeEventListener("focus", refreshIfStale);
    };
  }, [selectedDate, fetchData]);

  // Ensure selectedDate always appears in horizontal day strip even if closed
  const stripDays = useMemo(() => {
    const hasSelected = openDays.some((d) => d.date === selectedDate);
    if (hasSelected) return openDays;
    const activeCount = dayBookings.filter((b) => b.status !== "CANCELLED").length;
    const completedCount = dayBookings.filter((b) => b.status === "COMPLETED").length;
    const closedChip = {
      id: `closed-${selectedDate}`,
      date: selectedDate,
      isOpen: isDayOpen,
      totalSlots: daySlots.length,
      availableSlots: daySlots.filter((s) => s.status === "AVAILABLE").length,
      totalBookings: loadedDate === selectedDate ? activeCount : 0,
      completedBookings: loadedDate === selectedDate ? completedCount : 0,
    };
    return [...openDays, closedChip].sort((a, b) => a.date.localeCompare(b.date));
  }, [openDays, selectedDate, dayBookings, isDayOpen, daySlots, loadedDate]);

  const scrollStripToDate = useCallback(
    (targetDate: string, behavior: ScrollBehavior = "smooth") => {
      const container = dayStripRef.current;
      if (!container || stripDays.length === 0) return;

      const exactMatch = stripDays.find((d) => d.date === targetDate);
      const fallbackDay =
        stripDays.find((d) => d.date >= targetDate) ?? stripDays[stripDays.length - 1];
      const resolvedDate = exactMatch ? exactMatch.date : fallbackDay?.date;
      if (!resolvedDate) return;

      const targetEl = container.querySelector<HTMLElement>(`[data-date="${resolvedDate}"]`);
      if (!targetEl) return;

      const containerRect = container.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const targetLeft =
        container.scrollLeft +
        (targetRect.left - containerRect.left) -
        (container.clientWidth - targetRect.width) / 2;

      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior,
      });
    },
    [stripDays]
  );

  useEffect(() => {
    if (stripDays.length === 0) return;
    if (!hasScrolledToInitialDay.current) {
      hasScrolledToInitialDay.current = true;
      requestAnimationFrame(() => scrollStripToDate(selectedDate, "auto"));
    } else {
      scrollStripToDate(selectedDate, "smooth");
    }
  }, [stripDays, selectedDate, scrollStripToDate]);

  const handleSaveBreak = async (scope: "single" | "fromDate", force = false) => {
    setIsSavingBreak(true);
    try {
      const res = await fetch("/api/admin/barber-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setBreakTime",
          date: selectedDate,
          breakStartTime: breakTime,
          scope,
          force,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        tgHapticNotification("error");
        toast.error(
          data.error ||
          data.message ||
          (locale === "ru" ? "Ошибка сохранения перерыва" : "Error saving break")
        );
        return;
      }
      if (data.requiresConfirmation) {
        tgHapticNotification("warning");
        setBreakConflictInfo({
          scope,
          breakStartTime: data.breakStartTime || breakTime,
          breakEndTime: data.breakEndTime || addMinutesToTime(breakTime, 30),
          conflicts: data.conflicts || [],
          conflictingDates: data.conflictingDates || [],
        });
        return;
      }
      setBreakConflictInfo(null);
      setIsBreakExpanded(false);
      tgHapticNotification("success");
      const startStr = data.breakStartTime || breakTime;
      const endStr = data.breakEndTime || addMinutesToTime(breakTime, 30);
      toast.success(
        scope === "single"
          ? locale === "ru"
            ? `Перерыв на ${selectedDate}: ${startStr}–${endStr} сохранён`
            : locale === "hy"
              ? `${selectedDate} օրվա ընդմիջումը (${startStr}–${endStr}) պահպանված է`
              : `Break for ${selectedDate} (${startStr}–${endStr}) saved`
          : locale === "ru"
            ? `Перерыв ${startStr}–${endStr} сохранён`
            : locale === "hy"
              ? `Ընդմիջումը (${startStr}–${endStr}) պահպանված է`
              : `Break ${startStr}–${endStr} saved`
      );
      fetchData(selectedDate, true, true);
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка сети" : "Network error");
    } finally {
      setIsSavingBreak(false);
    }
  };

  const handleResetDayBreak = async (force = false) => {
    setIsSavingBreak(true);
    try {
      const res = await fetch("/api/admin/barber-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resetDayBreakTime",
          date: selectedDate,
          force,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        tgHapticNotification("error");
        toast.error(
          data.error ||
          data.message ||
          (locale === "ru" ? "Ошибка сброса перерыва" : "Error resetting break")
        );
        return;
      }
      if (data.requiresConfirmation) {
        tgHapticNotification("warning");
        setBreakConflictInfo({
          scope: "single",
          isReset: true,
          breakStartTime: data.breakStartTime || globalBreakTime,
          breakEndTime: data.breakEndTime || addMinutesToTime(globalBreakTime, 30),
          conflicts: data.conflicts || [],
          conflictingDates: data.conflictingDates || [],
        });
        return;
      }
      setBreakConflictInfo(null);
      setIsBreakExpanded(false);
      tgHapticNotification("success");
      const startStr = data.breakStartTime || globalBreakTime;
      const endStr = data.breakEndTime || addMinutesToTime(startStr, 30);
      toast.success(
        locale === "ru"
          ? `Перерыв на ${selectedDate} сброшен (${startStr}–${endStr})`
          : locale === "hy"
            ? `${selectedDate} օրվա ընդմիջումը վերականգնված է (${startStr}–${endStr})`
            : `Break for ${selectedDate} reset (${startStr}–${endStr})`
      );
      fetchData(selectedDate, true, true);
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка сети" : "Network error");
    } finally {
      setIsSavingBreak(false);
    }
  };

  const handleToggleDay = async (open: boolean) => {
    tgHapticImpact("medium");
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleDay",
          date: selectedDate,
          isOpen: open,
          duration: open ? 15 : undefined,
        }),
      });
      if (res.ok) {
        tgHapticNotification("success");
        toast.success(
          open
            ? locale === "ru"
              ? "День открыт"
              : locale === "hy"
                ? "Օրը բացված է"
                : "Day opened"
            : locale === "ru"
              ? "День закрыт"
              : locale === "hy"
                ? "Օրը փակված է"
                : "Day closed"
        );
      }
      await fetchData(selectedDate, true, true);
    } catch {
      tgHapticNotification("error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleTask = async (task: any) => {
    const nextCompleted = task.status !== "COMPLETED";
    tgHapticNotification(nextCompleted ? "success" : "warning");
    setDayBookings((prev) =>
      prev.map((b) =>
        b.id === task.id
          ? { ...b, status: nextCompleted ? "COMPLETED" : "CONFIRMED" }
          : b
      )
    );
    try {
      await fetch("/api/admin/barber-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleTask",
          bookingId: task.id,
          completed: nextCompleted,
        }),
      });
      fetchData(selectedDate, true, true);
    } catch {
      fetchData(selectedDate, true, true);
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmState) return;
    setIsConfirmLoading(true);
    try {
      if (confirmState.type === "booking") {
        const res = await fetch("/api/admin/barber-calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "cancelBooking",
            bookingId: confirmState.id,
          }),
        });
        if (!res.ok) throw new Error("Failed");
        tgHapticNotification("success");
        toast.success(
          locale === "ru"
            ? "Запись отменена, слоты освобождены"
            : locale === "hy"
              ? "Գրանցումը չեղարկված է"
              : "Booking cancelled"
        );
        setIsManualBookingOpen(false);
      } else {
        const res = await fetch("/api/admin/calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "deleteSlot", slotId: confirmState.id }),
        });
        if (!res.ok) throw new Error("Failed");
        tgHapticNotification("success");
        toast.success(
          locale === "ru"
            ? "Слот удалён"
            : locale === "hy"
              ? "Սլոտը հեռացված է"
              : "Slot deleted"
        );
      }
      setConfirmState(null);
      await fetchData(selectedDate, true, true);
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка удаления" : "Delete failed");
    } finally {
      setIsConfirmLoading(false);
    }
  };

  const handleOpenHourSubmit = async (startTime: string, durationMinutes: number) => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime.trim())) {
      toast.error(locale === "ru" ? "Неверный формат времени" : "Invalid time format");
      return;
    }
    setIsSlotActionLoading(true);
    try {
      const res = await fetch("/api/admin/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "createSlot",
          date: selectedDate,
          startTime: startTime.trim(),
          durationMinutes,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        tgHapticNotification("error");
        toast.error(err.error || err.message || "Failed to create slot");
      } else {
        tgHapticNotification("success");
        toast.success(
          locale === "ru"
            ? `Открыто с ${startTime}`
            : locale === "hy"
              ? `Բացված է ${startTime}-ից`
              : `Opened at ${startTime}`
        );
        setIsOpenHourSheetOpen(false);
        await fetchData(selectedDate, true, true);
      }
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка сети" : "Network error");
    } finally {
      setIsSlotActionLoading(false);
    }
  };

  const handleBlockRangeSubmit = async (startTime: string, endTime: string) => {
    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime.trim()) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime.trim())
    ) {
      toast.error(locale === "ru" ? "Неверный формат времени" : "Invalid time format");
      return;
    }
    if (startTime >= endTime && endTime !== "00:00") {
      toast.error(
        locale === "ru"
          ? "Конец должен быть позже начала"
          : locale === "hy"
            ? "Ավարտը պետք է լինի սկզբից հետո"
            : "End must be after start"
      );
      return;
    }
    setIsSlotActionLoading(true);
    try {
      const res = await fetch("/api/admin/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "blockRange",
          date: selectedDate,
          startTime: startTime.trim(),
          endTime: endTime.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        tgHapticNotification("error");
        toast.error(d.error || d.message || "Error blocking range");
      } else {
        tgHapticNotification("success");
        toast.success(
          locale === "ru"
            ? "Промежуток закрыт"
            : locale === "hy"
              ? "Միջակայքը փակված է"
              : "Range blocked"
        );
        setIsBlockRangeSheetOpen(false);
        await fetchData(selectedDate, true, true);
      }
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка сети" : "Network error");
    } finally {
      setIsSlotActionLoading(false);
    }
  };

  const getServiceLocalizedName = (srv: any) =>
    locale === "ru" ? srv.nameRu : locale === "hy" ? srv.nameHy : srv.nameEn;

  const toggleService = (id: string) => {
    tgHapticSelection();
    setIsCustomService(false);
    setSelectedServiceIds((prev) => {
      const newIds = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      let totalTime = 0;
      let totalPrice = 0;
      newIds.forEach((srvId) => {
        const srv = services.find((s) => s.id === srvId);
        if (srv) {
          totalTime += srv.durationMinutes;
          totalPrice += srv.priceMinorUnits;
        }
      });
      setBookingDuration(totalTime || 60);
      setServicePriceInput(String(totalPrice || 0));
      return newIds;
    });
  };

  const toggleCustom = () => {
    tgHapticSelection();
    setIsCustomService((prev) => {
      const next = !prev;
      if (next) {
        setSelectedServiceIds([]);
        setBookingDuration(60);
        setServicePriceInput(customServicePrice || "0");
      }
      return next;
    });
  };

  const onSubmitBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bookingTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) {
      toast.error(locale === "ru" ? "Укажите время" : "Select time");
      return;
    }

    setIsSubmitting(true);
    const [startH, startM] = bookingTime.split(":").map(Number);
    const maxDuration = 24 * 60 - (startH * 60 + startM);
    const finalDur = bookingDuration > 0 ? bookingDuration : 60;
    if (finalDur > maxDuration) {
      tgHapticNotification("error");
      toast.error(
        locale === "ru"
          ? `Невозможно записать: рабочий день заканчивается в 00:00. Доступно ${maxDuration} мин.`
          : `Cannot book: day ends at 00:00. Only ${maxDuration} mins available.`
      );
      setIsSubmitting(false);
      return;
    }

    const finalGuestName =
      guestName.trim() || (locale === "ru" ? "Клиент" : locale === "hy" ? "Հաճախորդ" : "Client");
    const rawPhone = guestPhone.trim();
    const finalGuestPhone = !rawPhone || rawPhone === "+374" ? "—" : rawPhone;

    let serviceItems: {
      serviceId: string | null;
      nameSnapshot: string;
      priceSnapshotMinor: number;
      durationSnapshotMin: number;
    }[] = [];

    const totalNumericPrice = isCustomService
      ? Math.max(0, Math.round(Number(customServicePrice) || 0))
      : Math.max(0, Math.round(Number(servicePriceInput) || 0));

    if (!isCustomService && selectedServiceIds.length > 0) {
      serviceItems = selectedServiceIds
        .map((id) => services.find((s) => s.id === id))
        .filter(Boolean)
        .map((srv) => ({
          serviceId: srv.id,
          nameSnapshot: getServiceLocalizedName(srv),
          priceSnapshotMinor: srv.priceMinorUnits,
          durationSnapshotMin: srv.durationMinutes,
        }));
    } else {
      const customName =
        customServiceName.trim() ||
        (locale === "ru" ? "Услуга" : locale === "hy" ? "Ծառայություն" : "Service");
      serviceItems = [
        {
          serviceId: null,
          nameSnapshot: customName,
          priceSnapshotMinor: totalNumericPrice,
          durationSnapshotMin: finalDur,
        },
      ];
    }

    const joinedServiceName = serviceItems.map((i) => i.nameSnapshot).join(" + ");

    try {
      const res = await fetch("/api/admin/barber-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editingBookingId ? "editManualBooking" : "createManualBooking",
          bookingId: editingBookingId,
          date: bookingDate,
          startTime: bookingTime,
          durationMinutes: finalDur,
          guestName: finalGuestName,
          guestPhone: finalGuestPhone,
          notes: bookingNotes.trim(),
          serviceId:
            !isCustomService && selectedServiceIds.length === 1
              ? selectedServiceIds[0]
              : null,
          serviceName: joinedServiceName,
          serviceItems,
          price: totalNumericPrice,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        tgHapticNotification("error");
        toast.error(
          (locale === "ru" ? "Ошибка: " : "Error: ") +
          (errData.error || errData.message || "Failed to save booking")
        );
        return;
      }

      tgHapticNotification("success");
      toast.success(
        editingBookingId
          ? locale === "ru"
            ? "Запись обновлена"
            : locale === "hy"
              ? "Գրանցումը թարմացված է"
              : "Booking updated"
          : locale === "ru"
            ? "Запись успешно создана"
            : locale === "hy"
              ? "Գրանցումը ստեղծված է"
              : "Booking created"
      );
      setIsManualBookingOpen(false);
      await fetchData(selectedDate, true, true);
    } catch {
      tgHapticNotification("error");
      toast.error(locale === "ru" ? "Ошибка сети" : "Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compute day bookings & slots
  const activeBookings = useMemo(
    () => dayBookings.filter((b) => b.status !== "CANCELLED"),
    [dayBookings]
  );

  const bookedSlots = useMemo(
    () => daySlots.filter((s) => s.status !== "AVAILABLE"),
    [daySlots]
  );

  const availableSlots = useMemo(() => {
    return daySlots.filter((s) => {
      if (s.status !== "AVAILABLE") return false;
      const sStart = timeToMin(s.startTime);
      const sEnd = timeToMin(s.endTime);
      const hasOverlap = bookedSlots.some((b) => {
        const bStart = timeToMin(b.startTime);
        const bEnd = timeToMin(b.endTime);
        return bStart < sEnd && bEnd > sStart;
      });
      return !hasOverlap;
    });
  }, [daySlots, bookedSlots]);

  const pastTodaySlotsCount = useMemo(() => {
    if (selectedDate !== todayStr) return 0;
    return availableSlots.filter((s) => s.startTime <= nowYerevanTime).length;
  }, [availableSlots, selectedDate, todayStr, nowYerevanTime]);

  const visibleAvailableSlots = useMemo(() => {
    if (selectedDate !== todayStr || showPastSlotsToday) return availableSlots;
    return availableSlots.filter((s) => s.startTime > nowYerevanTime);
  }, [availableSlots, selectedDate, todayStr, showPastSlotsToday, nowYerevanTime]);

  // Day stats
  const completedBookingsList = useMemo(
    () => activeBookings.filter((b) => b.status === "COMPLETED"),
    [activeBookings]
  );
  const pendingBookingsList = useMemo(
    () => activeBookings.filter((b) => b.status !== "COMPLETED"),
    [activeBookings]
  );
  const dayTotalRevenue = useMemo(
    () =>
      activeBookings.reduce(
        (sum, b) => sum + (Number(b.totalPriceMinorUnits) || 0),
        0
      ),
    [activeBookings]
  );

  const liveBookingId = useMemo(() => {
    if (selectedDate !== todayStr) return null;
    const found = pendingBookingsList.find(
      (b) => b.startTime <= nowYerevanTime && nowYerevanTime < b.endTime
    );
    return found?.id || null;
  }, [pendingBookingsList, selectedDate, todayStr, nowYerevanTime]);

  const nextUpBookingId = useMemo(() => {
    if (selectedDate !== todayStr) return null;
    const found = pendingBookingsList.find((b) => b.startTime > nowYerevanTime);
    return found?.id || null;
  }, [pendingBookingsList, selectedDate, todayStr, nowYerevanTime]);

  // Unified timeline entries (for "Таймлайн" view)
  const timelineEntries = useMemo(() => {
    const entries: Array<
      | { kind: "booking"; startTime: string; task: any }
      | { kind: "break"; startTime: string; endTime: string }
      | { kind: "gap"; startTime: string; endTime: string; durationMin: number }
    > = [];

    for (const b of activeBookings) {
      entries.push({ kind: "booking", startTime: b.startTime, task: b });
    }

    const breakStart = dayBreakTime;
    const breakEnd = addMinutesToTime(breakStart, 30);
    if (isDayOpen || activeBookings.length > 0) {
      entries.push({ kind: "break", startTime: breakStart, endTime: breakEnd });
    }

    // Group contiguous available slots into timeline free windows
    const sortedFree = [...visibleAvailableSlots].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    let currentGap: { startTime: string; endTime: string } | null = null;
    for (const slot of sortedFree) {
      if (!currentGap) {
        currentGap = { startTime: slot.startTime, endTime: slot.endTime };
      } else if (currentGap.endTime === slot.startTime) {
        currentGap.endTime = slot.endTime;
      } else {
        entries.push({
          kind: "gap",
          startTime: currentGap.startTime,
          endTime: currentGap.endTime,
          durationMin: timeToMin(currentGap.endTime) - timeToMin(currentGap.startTime),
        });
        currentGap = { startTime: slot.startTime, endTime: slot.endTime };
      }
    }
    if (currentGap) {
      entries.push({
        kind: "gap",
        startTime: currentGap.startTime,
        endTime: currentGap.endTime,
        durationMin: timeToMin(currentGap.endTime) - timeToMin(currentGap.startTime),
      });
    }

    const kindPriority = { booking: 0, break: 1, gap: 2 };
    return entries.sort((a, b) => {
      const cmp = a.startTime.localeCompare(b.startTime);
      if (cmp !== 0) return cmp;
      return kindPriority[a.kind] - kindPriority[b.kind];
    });
  }, [activeBookings, visibleAvailableSlots, dayBreakTime, isDayOpen]);

  // Open form for edit / create
  const openFormForEdit = (task: any) => {
    setEditingBookingId(task.id);
    setBookingDate(selectedDate);
    setBookingTime(task.startTime);
    setBookingDuration(task.totalDurationMinutes || 60);
    setGuestName(task.guestName || "");
    setGuestPhone(
      task.guestRealPhone ||
      (task.guestPhone && task.guestPhone !== "—" ? task.guestPhone : "")
    );
    setBookingNotes(task.notes || "");

    const items = Array.isArray(task.items) ? task.items : [];
    const matchedIds = items
      .map((i: any) => i.serviceId)
      .filter((id: any) => typeof id === "string" && services.some((s) => s.id === id));

    if (matchedIds.length > 0 && matchedIds.length === items.length) {
      setIsCustomService(false);
      setSelectedServiceIds(matchedIds);
      setCustomServiceName("");
      setCustomServicePrice("");
      setServicePriceInput(String(task.totalPriceMinorUnits ?? 0));
    } else if (items.length > 0) {
      setIsCustomService(true);
      setSelectedServiceIds([]);
      setCustomServiceName(items.map((i: any) => i.nameSnapshot).join(" + "));
      const total =
        typeof task.totalPriceMinorUnits === "number"
          ? task.totalPriceMinorUnits
          : items.reduce((s: number, i: any) => s + (i.priceSnapshotMinor || 0), 0);
      setCustomServicePrice(String(total));
      setServicePriceInput(String(total));
    } else {
      setIsCustomService(false);
      setSelectedServiceIds([]);
      setCustomServiceName("");
      setCustomServicePrice("");
      setServicePriceInput(String(task.totalPriceMinorUnits ?? 0));
    }
    setOpenedFromSpecificSlot(true);
    setIsDateTimeExpanded(false);
    setIsPriceEditorOpen(false);
    setIsNotesEditorOpen(Boolean(task.notes && String(task.notes).trim()));
    setIsManualBookingOpen(true);
  };

  const openForm = (time: string = "") => {
    tgHapticImpact("light");
    const hasSpecificSlot = Boolean(time);
    const defaultTime =
      time ||
      visibleAvailableSlots[0]?.startTime ||
      availableSlots[0]?.startTime ||
      "12:00";
    setEditingBookingId(null);
    setBookingDate(selectedDate);
    setGuestName("");
    setGuestPhone("+374 ");
    setBookingNotes("");
    setCustomServiceName("");
    setCustomServicePrice("");
    setBookingTime(defaultTime);
    setSelectedServiceIds([]);
    setIsCustomService(false);
    setBookingDuration(60);
    setServicePriceInput("0");
    setOpenedFromSpecificSlot(hasSpecificSlot);
    setIsDateTimeExpanded(false);
    setIsPriceEditorOpen(false);
    setIsNotesEditorOpen(false);
    setIsManualBookingOpen(true);
  };

  // Filtered recent clients for autocomplete
  const matchingRecentClients = useMemo(() => {
    const q = guestName.trim().toLowerCase();
    const p = guestPhone.replace("+374", "").trim().toLowerCase();
    if (!q && !p) return recentClients.slice(0, 5);
    return recentClients
      .filter(
        (c) =>
          (q && c.name.toLowerCase().includes(q)) ||
          (p && c.phone.toLowerCase().includes(p))
      )
      .slice(0, 5);
  }, [recentClients, guestName, guestPhone]);

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      tgHapticNotification("success");
      toast.success(
        locale === "ru"
          ? "Телефон скопирован"
          : locale === "hy"
            ? "Համարը պատճենված է"
            : "Phone copied"
      );
    } catch {
      // ignore
    }
  };

  const dateLocaleTag = getDateLocaleTag(locale);
  const selectedDateFormatted = new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
    dateLocaleTag,
    { weekday: "long", day: "numeric", month: "long" }
  );

  const dayOpenLabel =
    locale === "ru" ? "ОТКРЫТ" : locale === "hy" ? "ԲԱՑ Է" : "OPEN";
  const dayClosedLabel =
    locale === "ru" ? "ЗАКРЫТ" : locale === "hy" ? "ՓԱԿ Է" : "CLOSED";

  const breakRangeLabel = `${dayBreakTime}–${addMinutesToTime(dayBreakTime, 30)}`;

  const formPriceDisplay = isCustomService
    ? Number(customServicePrice) || 0
    : Number(servicePriceInput) || 0;

  const shouldCollapseCompleted =
    selectedDate === todayStr &&
    pendingBookingsList.length > 0 &&
    completedBookingsList.length > 0;

  const renderSlotGrid = () => {
    if (visibleAvailableSlots.length === 0 && pastTodaySlotsCount === 0) {
      return null;
    }

    const groups = [
      {
        key: "morning",
        icon: Sunrise,
        label:
          locale === "ru" ? "УТРО" : locale === "hy" ? "ԱՌԱՎՈՏ" : "MORNING",
        slots: visibleAvailableSlots.filter((s) => s.startTime < "12:00"),
      },
      {
        key: "afternoon",
        icon: Sun,
        label:
          locale === "ru" ? "ДЕНЬ" : locale === "hy" ? "ԿԵՍՕՐ" : "AFTERNOON",
        slots: visibleAvailableSlots.filter(
          (s) => s.startTime >= "12:00" && s.startTime < "17:00"
        ),
      },
      {
        key: "evening",
        icon: Moon,
        label:
          locale === "ru" ? "ВЕЧЕР" : locale === "hy" ? "ԵՐԵԿՈ" : "EVENING",
        slots: visibleAvailableSlots.filter((s) => s.startTime >= "17:00"),
      },
    ];

    return (
      <div className="pt-3 border-t border-white/10">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h4 className="text-xs text-zinc-400 font-bold uppercase tracking-wider">
            {locale === "ru"
              ? "Свободные часы"
              : locale === "hy"
                ? "Ազատ ժամեր"
                : "Free Hours"}{" "}
            ({visibleAvailableSlots.length})
          </h4>
          {selectedDate === todayStr && pastTodaySlotsCount > 0 && (
            <button
              type="button"
              onClick={() => {
                tgHapticSelection();
                setShowPastSlotsToday((v) => !v);
              }}
              className="text-[11px] font-mono text-zinc-400 hover:text-white px-2 py-0.5 rounded-lg bg-white/5 border border-white/10"
            >
              {showPastSlotsToday
                ? locale === "ru"
                  ? "Скрыть прошедшие"
                  : locale === "hy"
                    ? "Թաքցնել անցածը"
                    : "Hide past"
                : `${locale === "ru"
                  ? "Прошедшие"
                  : locale === "hy"
                    ? "Անցած"
                    : "Past"
                } (${pastTodaySlotsCount})`}
            </button>
          )}
        </div>

        <div className="space-y-4">
          {groups.map((grp) => {
            if (grp.slots.length === 0) return null;
            const Icon = grp.icon;
            return (
              <div key={grp.key} className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-neutral-400 font-semibold tracking-wider">
                  <Icon className="w-3.5 h-3.5 text-accent/80" />
                  <span>{grp.label}</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {grp.slots.map((slot) => (
                    <div key={slot.id} className="relative group">
                      <button
                        type="button"
                        onClick={() => openForm(slot.startTime)}
                        className="w-full py-2.5 px-2 bg-[#141418] border border-white/10 rounded-xl text-xs font-mono text-center hover:border-accent hover:text-accent active:scale-95 transition-all"
                      >
                        {slot.startTime}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          tgHapticImpact("light");
                          setConfirmState({
                            type: "slot",
                            id: slot.id,
                            title:
                              locale === "ru"
                                ? `Удалить слот ${slot.startTime}?`
                                : locale === "hy"
                                  ? `Հեռացնե՞լ ${slot.startTime} սլոտը:`
                                  : `Delete slot ${slot.startTime}?`,
                            description:
                              locale === "ru"
                                ? "Это время станет недоступным для онлайн-записи."
                                : locale === "hy"
                                  ? "Այս ժամը այլևս հասանելի չի լինի օնլայն գրանցման համար:"
                                  : "This time will no longer be available for booking.",
                          });
                        }}
                        aria-label={`Delete ${slot.startTime}`}
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 flex items-center justify-center bg-zinc-800 hover:bg-red-500 text-zinc-300 hover:text-white border border-white/15 rounded-full opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-md"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#14161f] flex flex-col">
      {/* Sticky Top Header + Day Strip */}
      <div className="sticky top-0 z-30 bg-[#14161f]/95 backdrop-blur-md border-b border-white/10 pt-[calc(env(safe-area-inset-top,0px)+8px)] pb-2">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 space-y-2">
          {/* Top Navigation & Quick Controls */}
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-300 hover:text-white transition-colors bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/10 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">
                {locale === "ru"
                  ? "Админка"
                  : locale === "hy"
                    ? "Վահանակ"
                    : "Admin"}
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
              {selectedDate !== todayStr && (
                <button
                  type="button"
                  onClick={() => {
                    tgHapticSelection();
                    setSelectedDate(todayStr);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:text-white transition-colors bg-accent/15 hover:bg-accent/25 px-2.5 py-1.5 rounded-xl border border-accent/35 shrink-0"
                >
                  {locale === "ru"
                    ? "Сегодня"
                    : locale === "hy"
                      ? "Այսօր"
                      : "Today"}
                </button>
              )}

              {/* Jump to any date (even closed) */}
              <button
                type="button"
                onClick={() => {
                  tgHapticSelection();
                  dateJumpInputRef.current?.showPicker?.();
                  dateJumpInputRef.current?.click();
                }}
                className="relative p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
                title={
                  locale === "ru"
                    ? "Выбрать дату"
                    : locale === "hy"
                      ? "Ընտրել ամսաթիվ"
                      : "Pick date"
                }
              >
                <Calendar className="w-4 h-4" />
                <input
                  ref={dateJumpInputRef}
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  aria-label="Pick date"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  tgHapticImpact("light");
                  fetchData(selectedDate, true, true);
                }}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors"
                aria-label="Refresh"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshing ? "animate-spin text-accent" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  tgHapticSelection();
                  const idx = ADMIN_LOCALES.indexOf(locale);
                  const next = ADMIN_LOCALES[(idx + 1) % ADMIN_LOCALES.length];
                  setLocale(next);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-mono font-bold text-accent tracking-wider uppercase transition-colors shrink-0"
                title={ADMIN_LOCALE_LABELS[locale].full}
              >
                {ADMIN_LOCALE_LABELS[locale].short}
              </button>
            </div>
          </div>

          {/* Horizontal Day Strip with Booking Count Badges & Load Bar */}
          <div
            ref={dayStripRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
          >
            {stripDays.map((d) => {
              const isSelected = d.date === selectedDate;
              const isToday = d.date === todayStr;
              const dt = new Date(`${d.date}T12:00:00`);
              const totalCount = d.totalBookings || 0;
              const freeCount = d.availableSlots || 0;
              const totalSlots = d.totalSlots || 0;
              const loadPct =
                totalSlots > 0
                  ? Math.min(100, Math.round(((totalSlots - freeCount) / totalSlots) * 100))
                  : 0;

              return (
                <button
                  key={d.id}
                  data-date={d.date}
                  type="button"
                  onClick={() => {
                    tgHapticSelection();
                    setSelectedDate(d.date);
                  }}
                  className={`relative min-w-[62px] px-2 pt-2 pb-1.5 rounded-2xl flex flex-col items-center justify-center border transition-all shrink-0 ${isSelected
                      ? "bg-accent/20 border-accent shadow-[0_0_16px_rgba(197,168,128,0.2)]"
                      : isToday
                        ? "bg-surface border-accent/40"
                        : d.isOpen
                          ? "bg-surface border-white/10"
                          : "bg-[#141418] border-red-500/25 opacity-75"
                    }`}
                >
                  {isToday && (
                    <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-accent" />
                  )}
                  {totalCount > 0 && (
                    <span
                      className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono font-bold flex items-center justify-center border ${isSelected
                          ? "bg-accent text-accent-foreground border-accent"
                          : "bg-[#232736] text-white border-white/20"
                        }`}
                    >
                      {totalCount}
                    </span>
                  )}
                  <span
                    className={`text-[10px] uppercase font-bold ${isSelected ? "text-accent" : "text-muted"
                      }`}
                  >
                    {dt.toLocaleDateString(dateLocaleTag, { weekday: "short" })}
                  </span>
                  <span className="text-lg font-bold text-foreground leading-tight my-0.5">
                    {dt.getDate()}
                  </span>
                  <span className="text-[9px] uppercase text-muted mb-1">
                    {dt.toLocaleDateString(dateLocaleTag, { month: "short" })}
                  </span>

                  {/* Subtle load / status bar */}
                  <div className="w-8 h-1 rounded-full bg-white/10 overflow-hidden">
                    {!d.isOpen ? (
                      <div className="h-full w-full bg-red-500/60" />
                    ) : (
                      <div
                        className={`h-full rounded-full ${freeCount > 0 ? "bg-emerald-400" : "bg-accent"
                          }`}
                        style={{ width: `${Math.max(loadPct, freeCount > 0 ? 35 : 15)}%` }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+92px)] space-y-3">
          {/* Day Card */}
          <div className="bg-surface/85 border border-white/10 rounded-3xl p-3.5 sm:p-5 shadow-lg space-y-3">
            {/* Day Header & Summary */}
            <div className="flex flex-col gap-2.5 border-b border-white/10 pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <h2 className="text-base sm:text-lg font-bold text-foreground capitalize truncate">
                    {selectedDateFormatted}
                  </h2>
                  {isDayOpen ? (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold tracking-wider">
                      {dayOpenLabel}
                    </span>
                  ) : (
                    <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-bold tracking-wider">
                      {dayClosedLabel}
                    </span>
                  )}
                </div>

                {/* View Mode Switch: Schedule vs Timeline */}
                <div className="inline-flex items-center bg-[#141418] p-0.5 rounded-xl border border-white/10 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      tgHapticSelection();
                      setViewMode("schedule");
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${viewMode === "schedule"
                        ? "bg-accent text-accent-foreground"
                        : "text-zinc-400 hover:text-white"
                      }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {locale === "ru"
                        ? "Список"
                        : locale === "hy"
                          ? "Ցանկ"
                          : "List"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      tgHapticSelection();
                      setViewMode("timeline");
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${viewMode === "timeline"
                        ? "bg-accent text-accent-foreground"
                        : "text-zinc-400 hover:text-white"
                      }`}
                  >
                    <GanttChart className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {locale === "ru"
                        ? "Таймлайн"
                        : locale === "hy"
                          ? "Ժամանակացույց"
                          : "Timeline"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Compact Summary Metrics Pills */}
              <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-200">
                  📋 {activeBookings.length}{" "}
                  {locale === "ru" ? "зап." : locale === "hy" ? "գր." : "book."}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                  ✓ {completedBookingsList.length}{" "}
                  {locale === "ru" ? "вып." : locale === "hy" ? "ավ." : "done"}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-300">
                  🟢 {visibleAvailableSlots.length}{" "}
                  {locale === "ru" ? "своб." : locale === "hy" ? "ազ." : "free"}
                </span>
                {dayTotalRevenue > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-accent/10 border border-accent/25 text-accent font-bold">
                    {formatCurrency(dayTotalRevenue, locale)}
                  </span>
                )}
              </div>
            </div>

            {/* Collapsible Compact Break Selector */}
            <div className="bg-[#141418] border border-white/10 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  tgHapticSelection();
                  setIsBreakExpanded((v) => !v);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-semibold text-zinc-200">
                    {locale === "ru"
                      ? `Перерыв: ${breakRangeLabel}`
                      : locale === "hy"
                        ? `Ընդմիջում՝ ${breakRangeLabel}`
                        : `Break: ${breakRangeLabel}`}
                  </span>
                  {isDayBreakOverride && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      {locale === "ru"
                        ? "Только этот день"
                        : locale === "hy"
                          ? "Միայն այս օրը"
                          : "Day override"}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[11px] font-mono text-zinc-400 shrink-0">
                  <span>
                    {isBreakExpanded
                      ? locale === "ru"
                        ? "Свернуть"
                        : locale === "hy"
                          ? "Փակել"
                          : "Hide"
                      : locale === "ru"
                        ? "Изменить"
                        : locale === "hy"
                          ? "Փոխել"
                          : "Edit"}
                  </span>
                  {isBreakExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </div>
              </button>

              {isBreakExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-white/10 space-y-2.5 animate-in fade-in duration-150">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <select
                      value={breakTime}
                      onChange={(e) => setBreakTime(e.target.value)}
                      className="w-full sm:w-auto sm:min-w-[185px] bg-[#1d202c] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-accent outline-none"
                    >
                      {BREAK_TIME_OPTIONS.map((tOpt) => (
                        <option key={tOpt} value={tOpt}>
                          {tOpt} ({tOpt} – {addMinutesToTime(tOpt, 30)})
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-1 sm:justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() => handleSaveBreak("single", false)}
                        isLoading={isSavingBreak}
                        className="px-3 py-2 text-xs font-bold rounded-xl border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                      >
                        {locale === "ru"
                          ? "Только этот день"
                          : locale === "hy"
                            ? "Միայն այս օրը"
                            : "This Day Only"}
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        type="button"
                        onClick={() => handleSaveBreak("fromDate", false)}
                        isLoading={isSavingBreak}
                        className="px-3 py-2 text-xs font-bold rounded-xl"
                      >
                        {locale === "ru"
                          ? "С этого дня далее"
                          : locale === "hy"
                            ? "Այս օրվանից հետո"
                            : "From This Day"}
                      </Button>
                    </div>
                  </div>

                  {isDayBreakOverride && (
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {locale === "ru"
                          ? `Общий перерыв: ${globalBreakTime}`
                          : locale === "hy"
                            ? `Ընդհանուր ընդմիջում՝ ${globalBreakTime}`
                            : `Default break: ${globalBreakTime}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleResetDayBreak(false)}
                        disabled={isSavingBreak}
                        className="font-mono text-amber-300 hover:text-amber-200 underline"
                      >
                        {locale === "ru"
                          ? "Сбросить к общему"
                          : locale === "hy"
                            ? "Վերականգնել ընդհանուրը"
                            : "Reset to default"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Day Content */}
            {isLoading && loadedDate !== selectedDate ? (
              <DayContentSkeleton />
            ) : !isDayOpen && activeBookings.length === 0 && availableSlots.length === 0 ? (
              /* Closed Day Empty State */
              <div className="py-10 px-4 text-center rounded-2xl bg-[#141418] border border-dashed border-white/15 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-400 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">
                    {locale === "ru"
                      ? "Этот день закрыт"
                      : locale === "hy"
                        ? "Այս օրը փակ է"
                        : "This day is closed"}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {locale === "ru"
                      ? "Откройте день для онлайн-записи или сразу добавьте клиента вручную."
                      : locale === "hy"
                        ? "Բացեք օրը օնլայն գրանցման համար կամ ավելացրեք հաճախորդ ձեռքով:"
                        : "Open the day for online bookings or add a client manually."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleToggleDay(true)}
                    className="rounded-xl"
                  >
                    {locale === "ru"
                      ? "Открыть день"
                      : locale === "hy"
                        ? "Բացել օրը"
                        : "Open Day"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openForm("12:00")}
                    className="rounded-xl border-white/20"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.barberCalendar.addClient}
                  </Button>
                </div>
              </div>
            ) : viewMode === "timeline" ? (
              /* TIMELINE VIEW: Unified chronological flow */
              <div className="space-y-2.5">
                {timelineEntries.length === 0 ? (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    {t.barberCalendar.noTasksToday}
                  </div>
                ) : (
                  timelineEntries.map((entry, idx) => {
                    if (entry.kind === "booking") {
                      const task = entry.task;
                      return (
                        <SwipeBooking
                          key={task.id}
                          task={task}
                          isDone={task.status === "COMPLETED"}
                          isLiveNow={task.id === liveBookingId}
                          isNextUp={task.id === nextUpBookingId}
                          locale={locale}
                          onToggleTask={handleToggleTask}
                          onEdit={openFormForEdit}
                          onCopyPhone={handleCopyPhone}
                          onRequestDelete={(tk) =>
                            setConfirmState({
                              type: "booking",
                              id: tk.id,
                              slots: tk.slots,
                              title:
                                locale === "ru"
                                  ? `Отменить запись ${tk.guestName}?`
                                  : locale === "hy"
                                    ? `Չեղարկե՞լ ${tk.guestName}-ի գրանցումը:`
                                    : `Cancel ${tk.guestName}'s booking?`,
                              description: `${tk.startTime}–${tk.endTime} • ${locale === "ru"
                                  ? "Слоты снова станут свободными."
                                  : locale === "hy"
                                    ? "Սլոտները նորից ազատ կդառնան:"
                                    : "Slots will become available again."
                                }`,
                            })
                          }
                        />
                      );
                    }

                    if (entry.kind === "break") {
                      return (
                        <div
                          key={`break-${idx}`}
                          onClick={() => setIsBreakExpanded(true)}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 cursor-pointer hover:bg-amber-500/15 transition-colors"
                        >
                          <div className="flex items-center gap-2 text-xs font-medium text-amber-200">
                            <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="font-mono font-bold">
                              {entry.startTime}–{entry.endTime}
                            </span>
                            <span>
                              •{" "}
                              {locale === "ru"
                                ? "Перерыв"
                                : locale === "hy"
                                  ? "Ընդմիջում"
                                  : "Break"}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-amber-300/80">
                            30 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "m"}
                          </span>
                        </div>
                      );
                    }

                    // Free gap window
                    return (
                      <div
                        key={`gap-${entry.startTime}-${idx}`}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#141418] border border-dashed border-emerald-500/25"
                      >
                        <div className="flex items-center gap-2 text-xs text-zinc-300 min-w-0">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                          <span className="font-mono font-semibold text-emerald-300">
                            {entry.startTime}–{entry.endTime}
                          </span>
                          <span className="text-zinc-400 truncate">
                            •{" "}
                            {locale === "ru"
                              ? "Свободно"
                              : locale === "hy"
                                ? "Ազատ"
                                : "Free"}{" "}
                            ({formatDurationShort(entry.durationMin, locale)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openForm(entry.startTime)}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-accent/15 hover:bg-accent/25 text-accent border border-accent/30 text-xs font-bold transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {locale === "ru"
                            ? "Записать"
                            : locale === "hy"
                              ? "Գրանցել"
                              : "Book"}
                        </button>
                      </div>
                    );
                  })
                )}

                {/* Keep 15-min slots accessible below in timeline view too? No, let's keep Schedule view as default with the 15-min tiles, and also render them below timeline if desired — or keep them in Schedule view. Rendering them below ensures nothing is ever hidden! */}
                {renderSlotGrid()}
              </div>
            ) : (
              /* SCHEDULE VIEW (default): Active bookings -> Collapsible completed -> 15-min Free Hours grid */
              <div className="space-y-4">
                {activeBookings.length === 0 ? (
                  <div className="py-6 px-4 text-center rounded-2xl bg-[#141418] border border-white/10 space-y-2">
                    <Sparkles className="w-5 h-5 text-accent mx-auto opacity-80" />
                    <p className="text-sm font-medium text-zinc-300">
                      {t.barberCalendar.noTasksToday}
                    </p>
                    <button
                      type="button"
                      onClick={() => openForm()}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t.barberCalendar.addClient}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {/* Pending / Active Bookings */}
                    {(shouldCollapseCompleted ? pendingBookingsList : activeBookings).map(
                      (task) => (
                        <SwipeBooking
                          key={task.id}
                          task={task}
                          isDone={task.status === "COMPLETED"}
                          isLiveNow={task.id === liveBookingId}
                          isNextUp={task.id === nextUpBookingId}
                          locale={locale}
                          onToggleTask={handleToggleTask}
                          onEdit={openFormForEdit}
                          onCopyPhone={handleCopyPhone}
                          onRequestDelete={(tk) =>
                            setConfirmState({
                              type: "booking",
                              id: tk.id,
                              slots: tk.slots,
                              title:
                                locale === "ru"
                                  ? `Отменить запись ${tk.guestName}?`
                                  : locale === "hy"
                                    ? `Չեղարկե՞լ ${tk.guestName}-ի գրանցումը:`
                                    : `Cancel ${tk.guestName}'s booking?`,
                              description: `${tk.startTime}–${tk.endTime} • ${locale === "ru"
                                  ? "Слоты снова станут свободными."
                                  : locale === "hy"
                                    ? "Սլոտները նորից ազատ կդառնան:"
                                    : "Slots will become available again."
                                }`,
                            })
                          }
                        />
                      )
                    )}

                    {/* Collapsible Completed Section on Today when pending bookings exist */}
                    {shouldCollapseCompleted && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            tgHapticSelection();
                            setShowCompletedOnToday((v) => !v);
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-300"
                        >
                          <span>
                            ✓{" "}
                            {locale === "ru"
                              ? `Выполнено (${completedBookingsList.length})`
                              : locale === "hy"
                                ? `Ավարտված (${completedBookingsList.length})`
                                : `Completed (${completedBookingsList.length})`}
                          </span>
                          {showCompletedOnToday ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {showCompletedOnToday && (
                          <div className="space-y-2 mt-2">
                            {completedBookingsList.map((task) => (
                              <SwipeBooking
                                key={task.id}
                                task={task}
                                isDone={true}
                                locale={locale}
                                onToggleTask={handleToggleTask}
                                onEdit={openFormForEdit}
                                onCopyPhone={handleCopyPhone}
                                onRequestDelete={(tk) =>
                                  setConfirmState({
                                    type: "booking",
                                    id: tk.id,
                                    slots: tk.slots,
                                    title:
                                      locale === "ru"
                                        ? `Отменить запись ${tk.guestName}?`
                                        : locale === "hy"
                                          ? `Չեղարկե՞լ ${tk.guestName}-ի գրանցումը:`
                                          : `Cancel ${tk.guestName}'s booking?`,
                                    description: `${tk.startTime}–${tk.endTime} • ${locale === "ru"
                                        ? "Слоты снова станут свободными."
                                        : locale === "hy"
                                          ? "Սլոտները նորից ազատ կդառնան:"
                                          : "Slots will become available again."
                                      }`,
                                  })
                                }
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 15-minute Free Hours Grid (preserved per user request, with mobile touch fix) */}
                {renderSlotGrid()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Thumb-Zone Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-[#14161f]/95 backdrop-blur-md border-t border-white/10 px-3 sm:px-6 pt-2.5 pb-[calc(env(safe-area-inset-bottom,0px)+10px)]">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <Button
            variant="primary"
            size="lg"
            type="button"
            onClick={() => openForm()}
            className="flex-1 py-3 rounded-2xl gap-2 font-bold normal-case shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
          >
            <Plus className="w-4 h-4" />
            {t.barberCalendar.addClient}
          </Button>
          <button
            type="button"
            onClick={() => {
              tgHapticSelection();
              setIsActionsSheetOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-white text-xs font-bold uppercase tracking-wider shrink-0 active:scale-95 transition-all"
          >
            <MoreHorizontal className="w-4 h-4 text-accent" />
            <span>
              {locale === "ru"
                ? "Ещё"
                : locale === "hy"
                  ? "Այլ"
                  : "More"}
            </span>
          </button>
        </div>
      </div>

      {/* Create / Edit Manual Booking Bottom Sheet (1-screen mobile layout) */}
      {isManualBookingOpen && (
        <div
          className="fixed inset-0 z-[115] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
          onClick={() => setIsManualBookingOpen(false)}
        >
          <motion.div
            drag="y"
            dragControls={sheetDragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 320 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_e, info) => {
              if (info.offset.y > 80 || info.velocity.y > 400) {
                tgHapticImpact("light");
                setIsManualBookingOpen(false);
              }
            }}
            className="relative w-full sm:max-w-md max-h-[92dvh] flex flex-col bg-[#1b1e29] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Draggable Sheet Header */}
            <div
              onPointerDown={(e) => sheetDragControls.start(e)}
              className="px-4 pt-2.5 pb-2.5 border-b border-white/10 shrink-0 touch-none cursor-grab active:cursor-grabbing"
            >
              <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-2.5 sm:hidden" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">
                  {editingBookingId
                    ? locale === "ru"
                      ? "Редактировать запись"
                      : locale === "hy"
                        ? "Խմբագրել գրանցումը"
                        : "Edit Booking"
                    : t.barberCalendar.addClient}
                </h3>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setIsManualBookingOpen(false)}
                  className="p-1.5 bg-white/5 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Form Body — fits 1 iPhone screen without scroll in common flow */}
            <form
              id="manual-booking-form"
              onSubmit={onSubmitBooking}
              className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5"
            >
              {/* 1. Compact Date • Time • Duration Summary Pill */}
              <div className="bg-[#14161f] border border-white/10 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    tgHapticSelection();
                    setIsDateTimeExpanded((v) => !v);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-1.5 min-w-0 text-xs font-mono text-white truncate">
                    <Clock className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="font-semibold text-zinc-200 capitalize">
                      {bookingDate
                        ? new Date(`${bookingDate}T12:00:00`).toLocaleDateString(
                            dateLocaleTag,
                            { day: "numeric", month: "short" }
                          )
                        : ""}
                    </span>
                    <span className="text-zinc-500">•</span>
                    <span className="font-bold text-accent">
                      {bookingTime || "12:00"}–
                      {addMinutesToTime(bookingTime || "12:00", bookingDuration || 60)}
                    </span>
                    <span className="text-zinc-500">•</span>
                    <span className="text-zinc-300">
                      {bookingDuration || 60}{" "}
                      {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "m"}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-accent shrink-0 inline-flex items-center gap-0.5">
                    {isDateTimeExpanded
                      ? locale === "ru"
                        ? "Готово"
                        : locale === "hy"
                          ? "Փակել"
                          : "Done"
                      : locale === "ru"
                        ? "Изм."
                        : locale === "hy"
                          ? "Փոխել"
                          : "Edit"}
                    {isDateTimeExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                {/* Quick Free-Time Chips when opened from general "+" button */}
                {!openedFromSpecificSlot &&
                  !editingBookingId &&
                  !isDateTimeExpanded &&
                  bookingDate === selectedDate &&
                  visibleAvailableSlots.length > 0 && (
                    <div className="relative px-2.5 pb-2 pt-0.5 border-t border-white/[0.06]">
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-6">
                        {visibleAvailableSlots.slice(0, 24).map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              tgHapticSelection();
                              setBookingTime(slot.startTime);
                            }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-mono border shrink-0 transition-colors ${
                              bookingTime === slot.startTime
                                ? "bg-accent text-accent-foreground border-accent font-bold"
                                : "bg-[#1b1e29] border-white/10 text-zinc-300"
                            }`}
                          >
                            {slot.startTime}
                          </button>
                        ))}
                      </div>
                      <div className="pointer-events-none absolute right-2 top-0 bottom-2 w-6 bg-gradient-to-l from-[#14161f] to-transparent" />
                    </div>
                  )}

                {/* Expanded Date / Time / Duration Controls */}
                {isDateTimeExpanded && (
                  <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2 animate-in fade-in duration-150">
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-[#1b1e29] border border-white/15 rounded-xl px-3 py-2 text-[16px] text-white focus:border-accent outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="time"
                        required
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-[#1b1e29] border border-white/15 rounded-xl px-3 py-2 text-[16px] text-white focus:border-accent outline-none"
                      />
                      <select
                        required
                        value={bookingDuration}
                        onChange={(e) => setBookingDuration(Number(e.target.value))}
                        className="w-full bg-[#1b1e29] border border-white/15 rounded-xl px-3 py-2 text-[16px] text-white focus:border-accent outline-none"
                      >
                        <option value={0} disabled>
                          {locale === "ru"
                            ? "Длительность"
                            : locale === "hy"
                              ? "Տևողություն"
                              : "Duration"}
                        </option>
                        {[10, 15, 20, 30, 45, 60, 90, 120, 150, 180].map((m) => (
                          <option key={m} value={m}>
                            {m} {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}
                          </option>
                        ))}
                        {![0, 10, 15, 20, 30, 45, 60, 90, 120, 150, 180].includes(
                          bookingDuration
                        ) &&
                          bookingDuration > 0 && (
                            <option value={bookingDuration}>
                              {bookingDuration}{" "}
                              {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}
                            </option>
                          )}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Client Name & Phone (Top Priority!) + 1-Tap Recent Clients */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.barberCalendar.clientName}
                    className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-[16px] text-white placeholder:text-zinc-500 focus:border-accent outline-none"
                  />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder={t.barberCalendar.clientPhone}
                    className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-[16px] font-mono text-white placeholder:text-zinc-500 focus:border-accent outline-none"
                  />
                </div>

                {!editingBookingId && matchingRecentClients.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {matchingRecentClients.map((rc, i) => (
                      <button
                        key={`${rc.name}-${i}`}
                        type="button"
                        onClick={() => {
                          tgHapticSelection();
                          setGuestName(rc.name);
                          setGuestPhone(rc.phone || "+374 ");
                        }}
                        className="px-2.5 py-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] text-zinc-200 shrink-0 active:scale-95 transition-transform"
                      >
                        {rc.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Services: 2-Column Custom Tap Cards (no native checkboxes, no nested scroll) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-400">
                    {t.barberCalendar.selectService}
                  </span>
                  <button
                    type="button"
                    onClick={toggleCustom}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors ${
                      isCustomService
                        ? "bg-accent text-accent-foreground border-accent font-bold"
                        : "bg-white/[0.05] text-zinc-300 border-white/15 hover:border-white/30"
                    }`}
                  >
                    +{" "}
                    {locale === "ru"
                      ? "Своя"
                      : locale === "hy"
                        ? "Այլ"
                        : "Custom"}
                  </button>
                </div>

                {!isCustomService ? (
                  <div className="grid grid-cols-2 gap-2">
                    {services.map((s) => {
                      const isSelected = selectedServiceIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleService(s.id)}
                          className={`relative flex flex-col justify-between p-2.5 rounded-2xl border text-left transition-all active:scale-[0.98] ${
                            isSelected
                              ? "bg-accent/15 border-accent shadow-[0_0_12px_rgba(197,168,128,0.16)]"
                              : "bg-[#14161f] border-white/10 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span
                              className={`text-xs font-semibold leading-snug line-clamp-2 ${
                                isSelected ? "text-white" : "text-zinc-200"
                              }`}
                            >
                              {getServiceLocalizedName(s)}
                            </span>
                            <span
                              className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                                isSelected
                                  ? "bg-accent border-accent text-accent-foreground"
                                  : "border-white/25 bg-transparent"
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px] font-mono">
                            <span className="text-zinc-400">
                              {s.durationMinutes}
                              {locale === "ru" ? "м" : locale === "hy" ? "ր" : "m"}
                            </span>
                            <span
                              className={`font-bold ${
                                isSelected ? "text-accent" : "text-zinc-200"
                              }`}
                            >
                              {formatCurrency(s.priceMinorUnits, locale)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={customServiceName}
                      onChange={(e) => setCustomServiceName(e.target.value)}
                      placeholder={
                        locale === "ru"
                          ? "Название услуги"
                          : locale === "hy"
                            ? "Ծառայության անուն"
                            : "Service name"
                      }
                      className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-[16px] text-white focus:border-accent outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={customServicePrice}
                      onChange={(e) => setCustomServicePrice(e.target.value)}
                      placeholder={
                        locale === "ru"
                          ? "Цена (֏)"
                          : locale === "hy"
                            ? "Արժեք (֏)"
                            : "Price (AMD)"
                      }
                      className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-[16px] font-mono text-white focus:border-accent outline-none"
                    />
                  </div>
                )}
              </div>

              {/* 4. Optional Price Override & Notes (Progressive Disclosure) */}
              <div className="space-y-2 pt-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  {!isCustomService && (
                    <button
                      type="button"
                      onClick={() => {
                        tgHapticSelection();
                        setIsPriceEditorOpen((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
                        isPriceEditorOpen
                          ? "bg-accent/15 border-accent/40 text-accent"
                          : "bg-[#14161f] border-white/10 text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      <Pencil className="w-3 h-3" />
                      <span>
                        {locale === "ru"
                          ? "Цена:"
                          : locale === "hy"
                            ? "Գին՝"
                            : "Price:"}{" "}
                        {formatCurrency(formPriceDisplay, locale)}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      tgHapticSelection();
                      setIsNotesEditorOpen((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition-colors ${
                      isNotesEditorOpen || bookingNotes.trim()
                        ? "bg-accent/15 border-accent/40 text-accent"
                        : "bg-[#14161f] border-white/10 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <StickyNote className="w-3 h-3" />
                    <span>
                      {bookingNotes.trim()
                        ? locale === "ru"
                          ? "Заметка ✓"
                          : locale === "hy"
                            ? "Նշում ✓"
                            : "Note ✓"
                        : locale === "ru"
                          ? "+ Заметка"
                          : locale === "hy"
                            ? "+ Նշում"
                            : "+ Note"}
                    </span>
                  </button>
                </div>

                {!isCustomService && isPriceEditorOpen && (
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={servicePriceInput}
                    onChange={(e) => setServicePriceInput(e.target.value)}
                    placeholder={t.barberCalendar.price}
                    className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-[16px] font-mono text-white focus:border-accent outline-none"
                  />
                )}

                {isNotesEditorOpen && (
                  <textarea
                    rows={2}
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder={
                      locale === "ru"
                        ? "Заметка (пожелания, детали...)"
                        : locale === "hy"
                          ? "Նշում (մանրամասներ...)"
                          : "Notes (optional)..."
                    }
                    className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-accent outline-none resize-none"
                  />
                )}
              </div>
            </form>

            {/* Sticky Bottom Sheet Footer */}
            <div className="px-4 pt-2.5 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] sm:pb-4 border-t border-white/10 bg-[#1b1e29] rounded-b-3xl flex items-center gap-2 shrink-0">
              {editingBookingId && (
                <button
                  type="button"
                  onClick={() => {
                    const currentTask = dayBookings.find(
                      (b) => b.id === editingBookingId
                    );
                    if (!currentTask) return;
                    tgHapticNotification("warning");
                    setConfirmState({
                      type: "booking",
                      id: currentTask.id,
                      slots: currentTask.slots,
                      title:
                        locale === "ru"
                          ? `Отменить запись ${currentTask.guestName}?`
                          : locale === "hy"
                            ? `Չեղարկե՞լ ${currentTask.guestName}-ի գրանցումը:`
                            : `Cancel ${currentTask.guestName}'s booking?`,
                      description: `${currentTask.startTime}–${currentTask.endTime}`,
                    });
                  }}
                  className="p-3 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 shrink-0 transition-colors"
                  aria-label="Delete booking"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}

              <Button
                variant="primary"
                type="submit"
                form="manual-booking-form"
                isLoading={isSubmitting}
                className="flex-1 py-3 rounded-2xl text-sm font-bold normal-case"
              >
                {editingBookingId
                  ? locale === "ru"
                    ? "Сохранить"
                    : locale === "hy"
                      ? "Պահպանել"
                      : "Save"
                  : locale === "ru"
                    ? "Записать"
                    : locale === "hy"
                      ? "Գրանցել"
                      : "Book"}{" "}
                • {bookingDuration || 60}{" "}
                {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "m"}
                {formPriceDisplay > 0
                  ? ` • ${formatCurrency(formPriceDisplay, locale)}`
                  : ""}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Day Actions Bottom Sheet */}
      <DayActionsSheet
        isOpen={isActionsSheetOpen}
        locale={locale}
        isDayOpen={isDayOpen}
        breakLabel={`${breakRangeLabel}${isDayBreakOverride
            ? locale === "ru"
              ? " (только этот день)"
              : ""
            : ""
          }`}
        onClose={() => setIsActionsSheetOpen(false)}
        onOpenHour={() => setIsOpenHourSheetOpen(true)}
        onBlockRange={() => setIsBlockRangeSheetOpen(true)}
        onToggleDay={(open) => handleToggleDay(open)}
        onOpenBreak={() => setIsBreakExpanded(true)}
      />

      {/* Open Hour Bottom Sheet (replaces window.prompt) */}
      <OpenHourSheet
        isOpen={isOpenHourSheetOpen}
        locale={locale}
        isLoading={isSlotActionLoading}
        onClose={() => setIsOpenHourSheetOpen(false)}
        onSubmit={handleOpenHourSubmit}
      />

      {/* Block Range Bottom Sheet (replaces two window.prompts) */}
      <BlockRangeSheet
        isOpen={isBlockRangeSheetOpen}
        locale={locale}
        isLoading={isSlotActionLoading}
        onClose={() => setIsBlockRangeSheetOpen(false)}
        onSubmit={handleBlockRangeSubmit}
      />

      {/* Delete Confirmation Bottom Sheet (replaces window.confirm) */}
      <ConfirmSheet
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel={
          locale === "ru"
            ? "Удалить"
            : locale === "hy"
              ? "Հեռացնել"
              : "Delete"
        }
        cancelLabel={t.common.cancel}
        variant="danger"
        isLoading={isConfirmLoading}
        onConfirm={executeConfirmedDelete}
        onClose={() => setConfirmState(null)}
      />

      {/* Break Time Conflict Warning Modal */}
      {breakConflictInfo && (
        <div className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70">
          <div className="relative w-full sm:max-w-md bg-[#1b1e29] border-t sm:border border-amber-500/30 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] sm:pb-5 shadow-2xl space-y-4">
            <div className="w-10 h-1 rounded-full bg-white/20 mx-auto sm:hidden" />
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  {locale === "ru"
                    ? "Внимание: есть запись"
                    : locale === "hy"
                      ? "Ուշադրություն՝ կա գրանցում"
                      : "Warning: Existing Booking"}
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {locale === "ru"
                    ? `На выбранное время перерыва (${breakConflictInfo.breakStartTime} – ${breakConflictInfo.breakEndTime}) уже есть регистрация:`
                    : locale === "hy"
                      ? `Ընտրված ընդմիջման ժամին (${breakConflictInfo.breakStartTime} – ${breakConflictInfo.breakEndTime}) արդեն կա գրանցում.`
                      : `There is already a booking during the selected break time (${breakConflictInfo.breakStartTime} – ${breakConflictInfo.breakEndTime}):`}
                </p>
              </div>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-1.5 bg-[#141418] border border-white/10 rounded-xl p-2.5 text-xs font-mono">
              {breakConflictInfo.conflicts.map((c, idx) => (
                <div
                  key={`${c.date}-${idx}`}
                  className="flex items-center justify-between text-amber-200/90 py-0.5"
                >
                  <span>
                    📅 {c.date} ({c.startTime}–{c.endTime})
                  </span>
                  <span className="truncate ml-2 text-white font-sans font-medium">
                    {c.guestName}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {breakConflictInfo.scope === "single"
                ? locale === "ru"
                  ? "Продолжить? Свободные слоты в этом интервале будут закрыты, а существующие записи сохранятся."
                  : locale === "hy"
                    ? "Շարունակե՞լ: Այս միջակայքի ազատ սլոտները կփակվեն, իսկ առկա գրանցումները կպահպանվեն:"
                    : "Continue? Free slots in this interval will be closed while existing bookings remain intact."
                : locale === "ru"
                  ? "Продолжить и закрыть время перерыва в те дни, где нет записи?"
                  : locale === "hy"
                    ? "Շարունակե՞լ և փակել ընդմիջման ժամը այն օրերին, որտեղ գրանցում չկա:"
                    : "Continue and close the break slots on the days without bookings?"}
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setBreakConflictInfo(null)}
                disabled={isSavingBreak}
                className="w-full py-2.5 text-xs font-bold border-white/20 rounded-2xl"
              >
                {locale === "ru" ? "Нет" : locale === "hy" ? "Ոչ" : "No"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="button"
                onClick={() =>
                  breakConflictInfo.isReset
                    ? handleResetDayBreak(true)
                    : handleSaveBreak(breakConflictInfo.scope, true)
                }
                isLoading={isSavingBreak}
                className="w-full py-2.5 text-xs font-bold rounded-2xl"
              >
                {locale === "ru"
                  ? "Продолжить"
                  : locale === "hy"
                    ? "Շարունակել"
                    : "Continue"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
