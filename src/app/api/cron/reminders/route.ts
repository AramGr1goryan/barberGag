import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { reminderService } from "@/services/reminder.service";
import { bookingService } from "@/services/booking.service";

function safeSecretEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    if (!cronSecret) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
      }
    } else {
      const authHeader = req.headers.get("authorization") || "";
      if (!safeSecretEqual(authHeader, `Bearer ${cronSecret}`)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const autoCompletedCount = await bookingService.autoCompletePastBookings();
    const result = await reminderService.checkAndSend30MinReminders();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      autoCompletedCount,
      ...result,
    });
  } catch (err: unknown) {
    console.error("Cron reminders error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Internal error" },
      { status: 500 }
    );
  }
}
