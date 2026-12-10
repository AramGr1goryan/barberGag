import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createAuthToken, verifyAuthToken, UserSessionPayload } from "@/lib/crypto";
import { Role } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const AUTH_COOKIE_NAME = "barber_auth_token";

export class AuthService {
  /**
   * Register a new customer
   */
  async register(params: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) {
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: params.phone },
          ...(params.email ? [{ email: params.email }] : []),
        ],
      },
    });

    if (existing) {
      if (existing.phone === params.phone) {
        throw new Error("PHONE_ALREADY_REGISTERED");
      }
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    const passwordHash = await bcrypt.hash(params.password, 10);

    const user = await prisma.user.create({
      data: {
        name: params.name,
        phone: params.phone,
        email: params.email || null,
        passwordHash,
        role: Role.USER,
        profile: {
          create: {},
        },
      },
      include: { profile: true },
    });

    const token = await createAuthToken({
      userId: user.id,
      role: user.role,
      phone: user.phone,
      name: user.name,
    });

    return { user, token };
  }

  /**
   * Authenticate user with email or phone + password
   */
  async login(identifier: string, password: string) {
    // 1. Check environment variables first (super admin)
    const envLogin = process.env.ADMIN_LOGIN;
    const envPass = process.env.ADMIN_PASSWORD;

    const safeCompare = (a: string, b: string) =>
      crypto.timingSafeEqual(
        crypto.createHash("sha256").update(a).digest(),
        crypto.createHash("sha256").update(b).digest()
      );

    if (envLogin && envPass && safeCompare(identifier, envLogin) && safeCompare(password, envPass)) {
      const token = await createAuthToken({
        userId: "env-admin",
        role: Role.ADMIN,
        phone: envLogin,
        name: "Super Admin",
      });
      return {
        user: {
          id: "env-admin",
          name: "Super Admin",
          phone: envLogin,
          email: envLogin,
          role: Role.ADMIN,
        },
        token,
      };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
      include: { profile: true },
    });

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    if (user.role === Role.ADMIN) {
      throw new Error("INVALID_CREDENTIALS"); // Disable DB-based admin login
    }

    const token = await createAuthToken({
      userId: user.id,
      role: user.role,
      phone: user.phone,
      name: user.name,
    });

    return { user, token };
  }

  /**
   * Retrieve current authenticated session from cookies (Server Components / Actions)
   */
  async getSession(): Promise<UserSessionPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAuthToken(token);
  }

  /**
   * Require admin privileges or throw error
   */
  async requireAdmin(): Promise<UserSessionPayload> {
    const session = await this.getSession();
    if (!session || session.role !== Role.ADMIN) {
      throw new Error("UNAUTHORIZED_ADMIN_ACCESS");
    }
    return session;
  }

  /**
   * Require admin privileges for Server Components, redirecting to login if unauthenticated or token is stale.
   */
  async requireAdminOrRedirect(): Promise<UserSessionPayload> {
    const session = await this.getSession();
    if (!session || session.role !== Role.ADMIN) {
      redirect("/admin/login");
    }
    return session;
  }
}

export const authService = new AuthService();
