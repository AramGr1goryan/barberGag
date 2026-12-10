import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";

let ephemeralDevSecret: Uint8Array | null = null;

function getEncodedSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable is required in production");
  }
  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32);
  }
  return ephemeralDevSecret;
}

export interface UserSessionPayload {
  userId: string;
  role: "USER" | "ADMIN";
  phone: string;
  name: string;
}

/**
 * Generate cryptographically secure 4-digit numeric OTP code.
 */
export function generateVerificationCode(): string {
  const num = crypto.randomInt(1000, 9999);
  return num.toString();
}

/**
 * Hash SMS code with salt using SHA-256
 */
export function hashVerificationCode(code: string, salt: string): string {
  return crypto.createHmac("sha256", salt).update(code).digest("hex");
}

/**
 * Generate random hex salt
 */
export function generateSalt(length = 16): string {
  return crypto.randomBytes(length).toString("hex");
}

/**
 * Generate secure session token (32 random bytes)
 */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Hash token for safe database storage
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Generate a JWT for authenticated user
 */
export async function createAuthToken(payload: UserSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getEncodedSecret());
}

/**
 * Verify and decode a JWT
 */
export async function verifyAuthToken(token: string): Promise<UserSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getEncodedSecret(), {
      algorithms: ["HS256"],
    });
    return payload as unknown as UserSessionPayload;
  } catch {
    return null;
  }
}
