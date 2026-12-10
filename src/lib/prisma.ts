import { PrismaClient } from "@prisma/client";

export function getResolvedDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL;
  // Ignore empty or stale db.prisma.io placeholder and allow NEON_DATABASE_URL override
  if (!envUrl || envUrl.includes("db.prisma.io")) {
    return process.env.NEON_DATABASE_URL || undefined;
  }
  return envUrl;
}

const resolvedUrl = getResolvedDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl
      ? {
          datasources: {
            db: {
              url: resolvedUrl,
            },
          },
        }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
