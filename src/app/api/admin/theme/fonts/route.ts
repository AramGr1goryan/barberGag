import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { fontService } from "@/services/font.service";
import { z } from "zod";

const fontUpdateSchema = z.object({
  fontHy: z.string().min(1).max(80).regex(/^[a-zA-Z0-9\s_-]+$/).optional(),
  fontRu: z.string().min(1).max(80).regex(/^[a-zA-Z0-9\s_-]+$/).optional(),
  fontEn: z.string().min(1).max(80).regex(/^[a-zA-Z0-9\s_-]+$/).optional(),
  customFontName: z.string().max(80).regex(/^[a-zA-Z0-9\s_-]*$/).optional(),
  customFontUrl: z
    .string()
    .max(500)
    .refine(
      (val) => val === "" || val.startsWith("https://") || val.startsWith("/"),
      "Custom font URL must start with https:// or /"
    )
    .optional(),
});

export async function GET() {
  try {
    await authService.requireAdmin();
    const fonts = await fontService.getFontSettings();
    return NextResponse.json({ success: true, fonts });
  } catch (err: unknown) {
    console.error("Fetch fonts error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 401 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await authService.requireAdmin();
    const body = await req.json();
    const validated = fontUpdateSchema.parse(body);

    const updated = await fontService.updateFontSettings(validated);

    return NextResponse.json({ success: true, fonts: updated });
  } catch (err: unknown) {
    console.error("Update fonts error:", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Failed to update fonts" },
      { status: err instanceof Error && err.name === "ZodError" ? 400 : 500 }
    );
  }
}
