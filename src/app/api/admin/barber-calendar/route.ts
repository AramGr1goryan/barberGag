import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { authService } from "@/services/auth.service";
import { adminService } from "@/services/admin.service";
import { availabilityService } from "@/services/availability.service";
import { bookingService } from "@/services/booking.service";
import { getBreakStartTime, getBreakStartTimeForDate } from "@/lib/settings";
import { getCurrentYerevanDateString } from "@/lib/timezone";
import { BookingStatus, SlotStatus } from "@prisma/client";
import { handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await authService.requireAdmin();
    await Promise.all([
      availabilityService.ensureCurrentMonthInitialized(),
      bookingService.autoCompletePastBookings(),
    ]);
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");
    const isLite = searchParams.get("lite") === "true";

    // 1. Fetch all open days (from past 7 days to next 60 days)
    const todayYerevanStr = getCurrentYerevanDateString();
    const todayDt = new Date(`${todayYerevanStr}T12:00:00Z`);
    todayDt.setUTCDate(todayDt.getUTCDate() - 7);
    const pastCutoff = todayDt.toISOString().split("T")[0];

    let openDays: any[] = [];
    let services: any[] = [];
    let recentClients: { name: string; phone: string }[] = [];

    if (!isLite) {
      const openDaysRecords = await prisma.availabilityDay.findMany({
        where: {
          isOpen: true,
          date: { gte: pastCutoff },
        },
        include: {
          slots: {
            select: { id: true, status: true, startTime: true, endTime: true },
          },
        },
        orderBy: { date: "asc" },
      });

      const allBookings = await prisma.booking.findMany({
        where: {
          date: { gte: pastCutoff },
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.PENDING_VERIFICATION] },
        },
        select: { id: true, date: true, status: true },
      });

      const bookingsByDate: Record<string, { total: number; completed: number }> = {};
      for (const b of allBookings) {
        if (!bookingsByDate[b.date]) bookingsByDate[b.date] = { total: 0, completed: 0 };
        bookingsByDate[b.date].total++;
        if (b.status === BookingStatus.COMPLETED) bookingsByDate[b.date].completed++;
      }

      openDays = openDaysRecords.map((d) => {
        const dayBookings = bookingsByDate[d.date] || { total: 0, completed: 0 };
        const availableSlotsCount = d.slots.filter((s) => s.status === SlotStatus.AVAILABLE).length;
        return {
          id: d.id,
          date: d.date,
          isOpen: d.isOpen,
          notes: d.notes,
          totalSlots: d.slots.length,
          availableSlots: availableSlotsCount,
          totalBookings: dayBookings.total,
          completedBookings: dayBookings.completed,
        };
      });

      services = await prisma.service.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true, nameRu: true, nameHy: true, nameEn: true, priceMinorUnits: true, durationMinutes: true,
        },
      });

      const recentBookings = await prisma.booking.findMany({
        where: {
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
        },
        orderBy: { createdAt: "desc" },
        take: 80,
        select: {
          guestName: true,
          guestPhone: true,
          guestRealPhone: true,
        },
      });

      const seenClients = new Set<string>();
      for (const rb of recentBookings) {
        const name = (rb.guestName || "").trim();
        const phone = (rb.guestRealPhone || rb.guestPhone || "").trim();
        if (!name || name === "Клиент" || name === "Client") continue;
        const cleanPhone = phone === "—" || phone === "+374" ? "" : phone;
        const key = `${name.toLowerCase()}|${cleanPhone}`;
        if (seenClients.has(key)) continue;
        seenClients.add(key);
        recentClients.push({ name, phone: cleanPhone });
        if (recentClients.length >= 25) break;
      }
    }

    // 3. If a specific date is requested, get its full details, slots, and bookings
    let selectedDayDetails = null;
    if (dateParam) {
      const day = await prisma.availabilityDay.findUnique({
        where: { date: dateParam },
        include: {
          slots: {
            orderBy: { startTime: "asc" },
          },
        },
      });

      const dayBookings = await prisma.booking.findMany({
        where: {
          date: dateParam,
          status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.PENDING_VERIFICATION, BookingStatus.CANCELLED] },
        },
        include: {
          items: true,
          slots: true,
        },
        orderBy: { startTime: "asc" },
      });

      selectedDayDetails = {
        date: dateParam,
        isOpen: day ? day.isOpen : false,
        slots: day?.slots || [],
        bookings: dayBookings,
      };
    }

    const breakInfo = dateParam
      ? await getBreakStartTimeForDate(dateParam)
      : {
          breakStartTime: await getBreakStartTime(),
          globalBreakStartTime: await getBreakStartTime(),
          isOverride: false,
        };

    return NextResponse.json({
      openDays,
      services,
      recentClients,
      selectedDayDetails,
      breakStartTime: breakInfo.globalBreakStartTime,
      dayBreakStartTime: breakInfo.breakStartTime,
      isDayBreakOverride: breakInfo.isOverride,
    });
  } catch (error: unknown) {
    return handleApiError(error, "Failed to load calendar data", 403);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await authService.requireAdmin();
    const body = await req.json();
    const { action } = body;

    // 1. Toggle task completed status
    if (action === "toggleTask") {
      const { bookingId, completed } = body;
      if (!bookingId) {
        return NextResponse.json({ error: "Booking ID required" }, { status: 400 });
      }

      const newStatus = completed ? BookingStatus.COMPLETED : BookingStatus.CONFIRMED;

      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: newStatus },
        include: { items: true, slots: true },
      });

      await adminService.logAudit({
        actorId: session.userId,
        actorEmail: session.phone,
        action: completed ? "TASK_COMPLETED" : "TASK_UNCOMPLETED",
        entity: "Booking",
        entityId: bookingId,
        metadata: { newStatus },
      });

      return NextResponse.json({ success: true, booking: updated });
    }
    // 1.5. Cancel Booking
    if (action === "cancelBooking") {
      const { bookingId } = body;
      if (!bookingId) return NextResponse.json({ error: "Missing bookingId" }, { status: 400 });
      
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { slots: true }
      });
      if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

      // Cancel booking and free slots
      await prisma.$transaction(async (tx) => {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: BookingStatus.CANCELLED }
        });
        
        if (booking.slots && booking.slots.length > 0) {
          await tx.availabilitySlot.updateMany({
            where: {
              id: { in: booking.slots.map(s => s.id) }
            },
            data: { status: SlotStatus.AVAILABLE }
          });
        }
      });

      await adminService.logAudit({
        actorId: session.userId,
        actorEmail: session.phone,
        action: "BOOKING_CANCELLED",
        entity: "Booking",
        entityId: bookingId,
        metadata: { status: "CANCELLED" },
      });

      return NextResponse.json({ success: true });
    }

    // 2. Manual Client Booking by Barber
    
    if (action === "editManualBooking") {
      const { bookingId, date, startTime, durationMinutes, guestName, guestPhone, serviceId, serviceName, price, notes, serviceItems } = body;
      
      const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { slots: true, items: true } });
      if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

      // Free old slots
      if (booking.slots.length > 0) {
        await prisma.availabilitySlot.updateMany({
          where: { id: { in: booking.slots.map(s => s.id) } },
          data: { status: "AVAILABLE" }
        });
      }

      const [startH, startM] = startTime.split(":").map(Number);
      const startTotalMin = startH * 60 + startM;
      const durMin = Math.max(10, Math.min(240, Number(durationMinutes) || 60));
      const endTotalMin = startTotalMin + durMin;
      const endH = Math.floor(endTotalMin / 60).toString().padStart(2, "0");
      const endM = (endTotalMin % 60).toString().padStart(2, "0");
      const calculatedEndTime = `${endH}:${endM}`;

      const day = await prisma.availabilityDay.upsert({
        where: { date },
        update: { isOpen: true },
        create: { date, isOpen: true },
      });

      const slotsNeeded = Math.ceil(durMin / 15);
      const createdSlotIds = [];
      for (let i = 0; i < slotsNeeded; i++) {
        const currentSlotMinutes = startTotalMin + i * 15;
        const currentSlotEndMinutes = currentSlotMinutes + 15;
        const cH = Math.floor(currentSlotMinutes / 60).toString().padStart(2, "0");
        const cM = (currentSlotMinutes % 60).toString().padStart(2, "0");
        const cEndH = Math.floor(currentSlotEndMinutes / 60).toString().padStart(2, "0");
        const cEndM = (currentSlotEndMinutes % 60).toString().padStart(2, "0");
        const slotStart = `${cH}:${cM}`;
        const slotEnd = `${cEndH}:${cEndM}`;
        
        const slot = await prisma.availabilitySlot.upsert({
          where: { availabilityDayId_startTime: { availabilityDayId: day.id, startTime: slotStart } },
          update: { status: "BOOKED", endTime: slotEnd },
          create: { availabilityDayId: day.id, startTime: slotStart, endTime: slotEnd, status: "BOOKED" }
        });
        createdSlotIds.push(slot.id);
      }

      const priceMinor = Math.max(0, Math.round(Number(price) || 0));
      const finalServiceId = (serviceId && serviceId !== "CUSTOM") ? serviceId : null;
      const trimmedPhone = typeof guestPhone === "string" ? guestPhone.trim() : "";
      const finalPhone = !trimmedPhone || trimmedPhone === "+374" ? "—" : trimmedPhone;
      const finalNotes = typeof notes === "string" && notes.trim() ? notes.trim() : null;

      const itemsToCreate = Array.isArray(serviceItems) && serviceItems.length > 0
        ? serviceItems.map((it: any, idx: number) => ({
            nameSnapshot: String(it.nameSnapshot || serviceName || "Услуга мастера"),
            priceSnapshotMinor:
              serviceItems.length === 1
                ? priceMinor
                : Math.max(0, Math.round(Number(it.priceSnapshotMinor) || 0)),
            durationSnapshotMin:
              serviceItems.length === 1
                ? durMin
                : Math.max(10, Math.round(Number(it.durationSnapshotMin) || durMin)),
            itemType: "SERVICE",
            serviceId: it.serviceId && it.serviceId !== "CUSTOM" ? String(it.serviceId) : (idx === 0 ? finalServiceId : null),
          }))
        : [
            {
              nameSnapshot: serviceName || "Услуга мастера",
              priceSnapshotMinor: priceMinor,
              durationSnapshotMin: durMin,
              itemType: "SERVICE",
              serviceId: finalServiceId,
            },
          ];

      // Update booking and disconnect old slots, connect new
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          guestName: guestName?.trim() || booking.guestName,
          guestPhone: finalPhone,
          notes: finalNotes,
          date,
          startTime,
          endTime: calculatedEndTime,
          totalDurationMinutes: durMin,
          totalPriceMinorUnits: priceMinor,
          slots: {
            set: createdSlotIds.map(id => ({ id }))
          },
          items: {
            deleteMany: {},
            create: itemsToCreate,
          }
        }
      });

      await adminService.logAudit({
        actorId: session.userId === "env-admin" ? undefined : session.userId,
        actorEmail: session.phone || session.userId,
        action: "MANUAL_BOOKING_UPDATED",
        entity: "Booking",
        entityId: bookingId,
        metadata: { date, startTime, guestName },
      });

      return NextResponse.json({ success: true });
    }

    if (action === "createManualBooking") {
      const {
        date,
        startTime,
        durationMinutes = 60,
        guestName,
        guestPhone,
        serviceName,
        serviceId,
        price = 0,
        notes,
        serviceItems,
      } = body;

      const bookingDate =
        date && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? date
          : getCurrentYerevanDateString();
      const startT =
        startTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)
          ? startTime
          : "12:00";
      const finalGuestName = guestName?.trim() || "Клиент";
      const trimmedPhone = typeof guestPhone === "string" ? guestPhone.trim() : "";
      const finalGuestPhone = !trimmedPhone || trimmedPhone === "+374" ? "—" : trimmedPhone;
      const finalNotes = typeof notes === "string" && notes.trim() ? notes.trim() : null;

      const durMin = Math.max(10, Math.min(240, Number(durationMinutes) || 60));
      const [startH, startM] = startT.split(":").map(Number);
      const startTotalMin = startH * 60 + startM;
      const endTotalMin = startTotalMin + durMin;

      const endH = Math.floor(endTotalMin / 60).toString().padStart(2, "0");
      const endM = (endTotalMin % 60).toString().padStart(2, "0");
      const calculatedEndTime = `${endH}:${endM}`;

      // 1. Ensure Day exists and is Open
      const day = await prisma.availabilityDay.upsert({
        where: { date: bookingDate },
        update: { isOpen: true },
        create: { date: bookingDate, isOpen: true },
      });

      const slotsNeeded = Math.ceil(durMin / 15);
      
      const createdSlotIds = [];
      for (let i = 0; i < slotsNeeded; i++) {
        const currentSlotMinutes = startTotalMin + i * 15;
        const currentSlotEndMinutes = currentSlotMinutes + 15;
        
        const cH = Math.floor(currentSlotMinutes / 60).toString().padStart(2, "0");
        const cM = (currentSlotMinutes % 60).toString().padStart(2, "0");
        const cEndH = Math.floor(currentSlotEndMinutes / 60).toString().padStart(2, "0");
        const cEndM = (currentSlotEndMinutes % 60).toString().padStart(2, "0");
        
        const slotStart = `${cH}:${cM}`;
        const slotEnd = `${cEndH}:${cEndM}`;
        
        const slot = await prisma.availabilitySlot.upsert({
          where: {
            availabilityDayId_startTime: {
              availabilityDayId: day.id,
              startTime: slotStart,
            }
          },
          update: {
            status: SlotStatus.BOOKED,
            endTime: slotEnd
          },
          create: {
            availabilityDayId: day.id,
            startTime: slotStart,
            endTime: slotEnd,
            status: SlotStatus.BOOKED
          }
        });
        createdSlotIds.push(slot.id);
      }

      // 3. Generate Booking Number
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const bookingNumber = `BK-${bookingDate.replace(/-/g, "")}-${randomSuffix}`;
      const priceMinor = Math.max(0, Math.round(Number(price) || 0));

      const finalServiceId = (serviceId && serviceId !== "CUSTOM") ? serviceId : null;

      const itemsToCreate = Array.isArray(serviceItems) && serviceItems.length > 0
        ? serviceItems.map((it: any, idx: number) => ({
            nameSnapshot: String(it.nameSnapshot || serviceName || "Услуга мастера"),
            priceSnapshotMinor:
              serviceItems.length === 1
                ? priceMinor
                : Math.max(0, Math.round(Number(it.priceSnapshotMinor) || 0)),
            durationSnapshotMin:
              serviceItems.length === 1
                ? durMin
                : Math.max(10, Math.round(Number(it.durationSnapshotMin) || durMin)),
            itemType: "SERVICE",
            serviceId: it.serviceId && it.serviceId !== "CUSTOM" ? String(it.serviceId) : (idx === 0 ? finalServiceId : null),
          }))
        : [
            {
              nameSnapshot: serviceName || "Услуга мастера",
              priceSnapshotMinor: priceMinor,
              durationSnapshotMin: durMin,
              itemType: "SERVICE",
              serviceId: finalServiceId,
            },
          ];

      // 4. Create Booking (past dates auto-complete to COMPLETED immediately)
      const todayYerevanStr = getCurrentYerevanDateString();
      const initialStatus =
        bookingDate < todayYerevanStr ? BookingStatus.COMPLETED : BookingStatus.CONFIRMED;

      const booking = await prisma.booking.create({
        data: {
          bookingNumber,
          guestName: finalGuestName,
          guestPhone: finalGuestPhone,
          notes: finalNotes,
          date: bookingDate,
          startTime: startT,
          endTime: calculatedEndTime,
          totalDurationMinutes: durMin,
          totalPriceMinorUnits: priceMinor,
          status: initialStatus,
          slots: {
            connect: createdSlotIds.map(id => ({ id }))
          },
          items: {
            create: itemsToCreate,
          },
        },
        include: {
          items: true,
          slots: true,
        },
      });

      // 5. Send Telegram notification
      const { telegramService } = await import("@/services/telegram.service");
      try {
        await telegramService.notifyNewBooking(booking.id);
      } catch (err) {
        console.error("Failed to send telegram notification for manual booking:", err);
      }

      await adminService.logAudit({
        actorId: session.userId === "env-admin" ? undefined : session.userId,
        actorEmail: session.phone || session.userId,
        action: "MANUAL_BOOKING_CREATED",
        entity: "Booking",
        entityId: booking.id,
        metadata: { date, startTime, guestName, guestPhone },
      });

      return NextResponse.json({ success: true, booking });
    }

    if (action === "setBreakTime" || action === "resetDayBreakTime") {
      const { date, breakStartTime, force, scope } = body;
      const validTime =
        typeof breakStartTime === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(breakStartTime.trim())
          ? breakStartTime.trim()
          : "12:00";
      const targetDate =
        typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? date
          : getCurrentYerevanDateString();

      const isSingleDay = action === "resetDayBreakTime" || scope === "single";

      const result =
        action === "resetDayBreakTime"
          ? await availabilityService.resetBreakTimeForDay(targetDate, Boolean(force))
          : isSingleDay
          ? await availabilityService.applyBreakTimeForDay(
              targetDate,
              validTime,
              Boolean(force)
            )
          : await availabilityService.applyBreakTime(
              targetDate,
              validTime,
              Boolean(force)
            );

      if (result.applied) {
        try {
          revalidatePath("/api/availability/slots");
          revalidatePath("/api/availability/dates");
        } catch {
          // ignore revalidation errors
        }

        await adminService.logAudit({
          actorId: session.userId === "env-admin" ? undefined : session.userId,
          actorEmail: session.phone || session.userId,
          action:
            action === "resetDayBreakTime"
              ? "RESET_BARBER_DAY_BREAK_TIME"
              : isSingleDay
              ? "SET_BARBER_DAY_BREAK_TIME"
              : "SET_BARBER_BREAK_TIME",
          entity: "AvailabilitySlot",
          metadata: {
            date: targetDate,
            scope: isSingleDay ? "single" : "fromDate",
            breakStartTime: result.breakStartTime,
            breakEndTime: result.breakEndTime,
            closedDaysCount: result.closedDaysCount,
            skippedDates: result.skippedDates,
          },
        });
      }

      return NextResponse.json({
        success: result.applied,
        ...result,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: unknown) {
    return handleApiError(error, "Error processing calendar action", 400);
  }
}
