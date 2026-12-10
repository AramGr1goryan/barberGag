"use client";

import React, { useState, useEffect } from "react";
import { AdminLocale } from "@/i18n/admin";
import { Button } from "@/components/ui/Button";
import { AdminLanguageSwitcher } from "../AdminLanguageSwitcher";
import {
  X,
  Plus,
  Trash2,
  Coffee,
  Clock,
  Lock,
  Unlock,
  AlertTriangle,
  CalendarPlus,
  Ban,
} from "lucide-react";

interface ConfirmSheetProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: "danger" | "primary";
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  isLoading = false,
  onConfirm,
  onClose,
}: ConfirmSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm bg-[#1b1e29] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] sm:pb-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto sm:hidden" />
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-2xl shrink-0 ${
              variant === "danger"
                ? "bg-red-500/15 text-red-400"
                : "bg-accent/15 text-accent"
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="text-xs text-zinc-300 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isLoading}
            className="w-full rounded-2xl border-white/15"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant === "danger" ? "danger" : "primary"}
            size="md"
            onClick={onConfirm}
            isLoading={isLoading}
            className="w-full rounded-2xl"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface DayActionsSheetProps {
  isOpen: boolean;
  locale: AdminLocale;
  isDayOpen: boolean;
  breakLabel: string;
  onClose: () => void;
  onOpenHour: () => void;
  onBlockRange: () => void;
  onToggleDay: (open: boolean) => void;
  onOpenBreak: () => void;
}

export function DayActionsSheet({
  isOpen,
  locale,
  isDayOpen,
  breakLabel,
  onClose,
  onOpenHour,
  onBlockRange,
  onToggleDay,
  onOpenBreak,
}: DayActionsSheetProps) {
  if (!isOpen) return null;

  const title =
    locale === "ru"
      ? "Действия с днём"
      : locale === "hy"
      ? "Օրվա գործողություններ"
      : "Day Actions";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1e29] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] sm:pb-5 shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto sm:hidden" />
        <div className="flex items-center justify-between pb-1">
          <h3 className="text-base font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 text-zinc-300 hover:text-white"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenHour();
            }}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-left transition-colors"
          >
            <div className="p-2 rounded-xl bg-accent/15 text-accent">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                {locale === "ru"
                  ? "Открыть час"
                  : locale === "hy"
                  ? "Բացել ժամ"
                  : "Open Hour"}
              </div>
              <div className="text-[11px] text-zinc-400">
                {locale === "ru"
                  ? "Добавить свободные слоты вручную"
                  : locale === "hy"
                  ? "Ձեռքով ավելացնել ազատ ժամ"
                  : "Add available slots manually"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBlockRange();
            }}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-left transition-colors"
          >
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Ban className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                {locale === "ru"
                  ? "Закрыть промежуток"
                  : locale === "hy"
                  ? "Փակել ժամանակահատված"
                  : "Block Time Range"}
              </div>
              <div className="text-[11px] text-zinc-400">
                {locale === "ru"
                  ? "Убрать свободные слоты в интервале"
                  : locale === "hy"
                  ? "Հեռացնել ազատ սլոտները միջակայքից"
                  : "Remove free slots in a range"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBreak();
            }}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-left transition-colors"
          >
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300">
              <Coffee className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                {locale === "ru"
                  ? "Настроить перерыв"
                  : locale === "hy"
                  ? "Կարգավորել ընդմիջումը"
                  : "Break Settings"}
              </div>
              <div className="text-[11px] text-zinc-400">{breakLabel}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onToggleDay(!isDayOpen);
            }}
            className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-colors ${
              isDayOpen
                ? "bg-red-500/10 hover:bg-red-500/15 border-red-500/30"
                : "bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/30"
            }`}
          >
            <div
              className={`p-2 rounded-xl ${
                isDayOpen
                  ? "bg-red-500/20 text-red-400"
                  : "bg-emerald-500/20 text-emerald-400"
              }`}
            >
              {isDayOpen ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </div>
            <div>
              <div
                className={`text-sm font-semibold ${
                  isDayOpen ? "text-red-300" : "text-emerald-300"
                }`}
              >
                {isDayOpen
                  ? locale === "ru"
                    ? "Закрыть весь день"
                    : locale === "hy"
                    ? "Փակել ամբողջ օրը"
                    : "Close Day"
                  : locale === "ru"
                  ? "Открыть день (10:00–23:00)"
                  : locale === "hy"
                  ? "Բացել օրը (10:00–23:00)"
                  : "Open Day (10:00–23:00)"}
              </div>
              <div className="text-[11px] text-zinc-400">
                {isDayOpen
                  ? locale === "ru"
                    ? "Клиенты не смогут записываться на этот день"
                    : locale === "hy"
                    ? "Հաճախորդները չեն կարողանա գրանցվել"
                    : "Stop online bookings for this date"
                  : locale === "ru"
                  ? "Открыть дату и сгенерировать слоты"
                  : locale === "hy"
                  ? "Բացել ամսաթիվը և ստեղծել սլոտներ"
                  : "Open date and generate 15-min slots"}
              </div>
            </div>
          </button>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">
              {locale === "ru" ? "Язык" : locale === "hy" ? "Լեզու" : "Language"}
            </span>
            <AdminLanguageSwitcher />
          </div>
        </div>
      </div>
    </div>
  );
}

const QUICK_HOURS = [
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

interface OpenHourSheetProps {
  isOpen: boolean;
  locale: AdminLocale;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (startTime: string, durationMinutes: number) => void;
}

export function OpenHourSheet({
  isOpen,
  locale,
  isLoading,
  onClose,
  onSubmit,
}: OpenHourSheetProps) {
  const [time, setTime] = useState("14:00");
  const [duration, setDuration] = useState(60);

  useEffect(() => {
    if (isOpen) {
      setTime("14:00");
      setDuration(60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1e29] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] sm:pb-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent" />
            <h3 className="text-base font-bold text-white">
              {locale === "ru"
                ? "Открыть час / слот"
                : locale === "hy"
                ? "Բացել ժամ / սլոտ"
                : "Open Hour / Slot"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 text-zinc-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-zinc-400 font-medium block">
            {locale === "ru"
              ? "Быстрый выбор времени"
              : locale === "hy"
              ? "Արագ ժամի ընտրություն"
              : "Quick select"}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_HOURS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setTime(h)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
                  time === h
                    ? "bg-accent text-accent-foreground border-accent font-bold"
                    : "bg-[#14161f] border-white/10 text-zinc-300 hover:border-white/25"
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              {locale === "ru" ? "Время" : locale === "hy" ? "Ժամ" : "Time"}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2.5 text-[16px] text-white outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              {locale === "ru"
                ? "Длительность"
                : locale === "hy"
                ? "Տևողություն"
                : "Duration"}
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2.5 text-[16px] text-white outline-none focus:border-accent"
            >
              <option value={15}>15 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}</option>
              <option value={30}>30 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}</option>
              <option value={45}>45 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}</option>
              <option value={60}>60 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}</option>
              <option value={120}>120 {locale === "ru" ? "мин" : locale === "hy" ? "ր" : "min"}</option>
            </select>
          </div>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          isLoading={isLoading}
          onClick={() => onSubmit(time, duration)}
          className="w-full rounded-2xl py-3"
        >
          <Plus className="w-4 h-4" />
          {locale === "ru"
            ? `Открыть ${time}`
            : locale === "hy"
            ? `Բացել ${time}`
            : `Open ${time}`}
        </Button>
      </div>
    </div>
  );
}

interface BlockRangeSheetProps {
  isOpen: boolean;
  locale: AdminLocale;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (startTime: string, endTime: string) => void;
}

export function BlockRangeSheet({
  isOpen,
  locale,
  isLoading,
  onClose,
  onSubmit,
}: BlockRangeSheetProps) {
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");

  useEffect(() => {
    if (isOpen) {
      setStartTime("14:00");
      setEndTime("16:00");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const presets = [
    {
      label: locale === "ru" ? "Утро 10–13" : locale === "hy" ? "Առավոտ 10–13" : "Morning 10–13",
      start: "10:00",
      end: "13:00",
    },
    {
      label: locale === "ru" ? "День 13–17" : locale === "hy" ? "Ցերեկ 13–17" : "Day 13–17",
      start: "13:00",
      end: "17:00",
    },
    {
      label: locale === "ru" ? "Вечер 17–23" : locale === "hy" ? "Երեկո 17–23" : "Evening 17–23",
      start: "17:00",
      end: "23:00",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1b1e29] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] sm:pb-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ban className="w-4 h-4 text-red-400" />
            <h3 className="text-base font-bold text-white">
              {locale === "ru"
                ? "Закрыть промежуток"
                : locale === "hy"
                ? "Փակել ժամանակահատված"
                : "Block Time Range"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 text-zinc-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setStartTime(p.start);
                setEndTime(p.end);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                startTime === p.start && endTime === p.end
                  ? "bg-red-500/20 border-red-400/50 text-red-200"
                  : "bg-[#14161f] border-white/10 text-zinc-300 hover:border-white/25"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              {locale === "ru" ? "С" : locale === "hy" ? "Սկիզբ" : "From"}
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2.5 text-[16px] text-white outline-none focus:border-red-400"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              {locale === "ru" ? "До" : locale === "hy" ? "Ավարտ" : "To"}
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-[#14161f] border border-white/15 rounded-xl px-3 py-2.5 text-[16px] text-white outline-none focus:border-red-400"
            />
          </div>
        </div>

        <Button
          type="button"
          variant="danger"
          size="md"
          isLoading={isLoading}
          onClick={() => onSubmit(startTime, endTime)}
          className="w-full rounded-2xl py-3"
        >
          <Trash2 className="w-4 h-4" />
          {locale === "ru"
            ? `Закрыть ${startTime} – ${endTime}`
            : locale === "hy"
            ? `Փակել ${startTime} – ${endTime}`
            : `Block ${startTime} – ${endTime}`}
        </Button>
      </div>
    </div>
  );
}
