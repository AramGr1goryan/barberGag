import { prisma } from "@/lib/prisma";

export class ProfileService {
  /**
   * Get user profile details
   */
  async getUserProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        profile: {
          select: {
            photoUrl: true,
            preferredHaircut: true,
            hairColor: true,
            preferences: true,
          },
        },
      },
    });
  }

  /**
   * Update user profile preferences
   */
  async updateProfile(userId: string, data: {
    name?: string;
    preferredHaircut?: string | null;
    hairColor?: string | null;
    preferences?: string | null;
    photoUrl?: string | null;
  }) {
    const { name, ...profileData } = data;

    if (name) {
      await prisma.user.update({
        where: { id: userId },
        data: { name },
      });
    }

    return prisma.profile.upsert({
      where: { userId },
      update: profileData,
      create: {
        userId,
        ...profileData,
      },
    });
  }

  /**
   * Get customer appointment history
   */
  async getUserBookings(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      select: {
        id: true,
        bookingNumber: true,
        date: true,
        startTime: true,
        endTime: true,
        totalPriceMinorUnits: true,
        status: true,
        items: {
          select: {
            nameSnapshot: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const profileService = new ProfileService();
