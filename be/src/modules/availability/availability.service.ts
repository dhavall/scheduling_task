import type { PrismaClient } from "@prisma/client";
import { AppError } from "../../shared/errors/app-error";
import { isFutureOrToday, timeToMinutes } from "../../shared/utils/date-time";
import { prisma } from "../../shared/utils/prisma";
import { createAvailabilitySchema, type CreateAvailabilityInput } from "./availability.schemas";
import { generateSlots } from "./slot-generator";

export type AdminSlotStatus = "AVAILABLE" | "BOOKED";

export class AvailabilityService {
  constructor(private readonly db: PrismaClient = prisma) {}

  async createAvailability(userId: string, input: CreateAvailabilityInput) {
    const parsed = createAvailabilitySchema.parse(input);

    if (!isFutureOrToday(parsed.date)) {
      throw new AppError("VALIDATION_ERROR", "Availability date cannot be in the past");
    }

    if (timeToMinutes(parsed.endTime) <= timeToMinutes(parsed.startTime)) {
      throw new AppError("VALIDATION_ERROR", "End time must be after start time");
    }

    const slots = generateSlots(parsed.startTime, parsed.endTime);
    if (slots.length === 0) {
      throw new AppError("VALIDATION_ERROR", "Availability must create at least one 30-minute slot");
    }

    const overlapping = await this.db.availabilityWindow.findFirst({
      where: {
        userId,
        date: parsed.date,
        startTime: { lt: parsed.endTime },
        endTime: { gt: parsed.startTime },
      },
    });

    if (overlapping) {
      throw new AppError("CONFLICT", "Availability overlaps with an existing window");
    }

    return this.db.availabilityWindow.create({
      data: {
        userId,
        date: parsed.date,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
      },
    });
  }

  async getDashboardOverview(userId: string) {
    const [user, bookingLink, availabilityWindows] = await Promise.all([
      this.db.user.findUnique({
        where: { id: userId },
      }),
      this.db.bookingLink.findUnique({
        where: { userId },
      }),
      this.db.availabilityWindow.findMany({
        where: { userId },
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
      }),
    ]);

    if (!user) {
      throw new AppError("UNAUTHORIZED", "Unauthorized");
    }

    return {
      user,
      bookingLink,
      availabilityWindows,
    };
  }

  async getAvailabilityWindowSlots(userId: string, availabilityWindowId: string) {
    const availabilityWindow = await this.db.availabilityWindow.findFirst({
      where: {
        id: availabilityWindowId,
        userId,
      },
      include: {
        bookings: {
          select: {
            startTime: true,
          },
        },
      },
    });

    if (!availabilityWindow) {
      throw new AppError("NOT_FOUND", "Availability window not found");
    }

    const bookedStarts = new Set(availabilityWindow.bookings.map(booking => booking.startTime));

    return generateSlots(availabilityWindow.startTime, availabilityWindow.endTime).map(slot => ({
      ...slot,
      status: (bookedStarts.has(slot.startTime) ? "BOOKED" : "AVAILABLE") as AdminSlotStatus,
    }));
  }
}
