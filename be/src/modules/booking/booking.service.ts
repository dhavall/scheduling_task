import type { PrismaClient } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { AppError } from "../../shared/errors/app-error";
import { isFutureOrToday, isSlotInFuture } from "../../shared/utils/date-time";
import { prisma } from "../../shared/utils/prisma";
import { generateSlots } from "../availability/slot-generator";
import { bookSlotSchema, type BookSlotInput } from "./booking.schemas";

type PublicBookingPage = {
  slug: string;
  hostName: string;
  availableDates: string[];
};

export class BookingService {
  constructor(private readonly db: PrismaClient = prisma) {}

  async publicBookingPage(slug: string): Promise<PublicBookingPage> {
    const link = await this.db.bookingLink.findUnique({
      where: { slug },
      include: {
        user: true,
      },
    });

    if (!link || !link.isActive) {
      throw new AppError("NOT_FOUND", "Booking link not found");
    }

    const windows = await this.db.availabilityWindow.findMany({
      where: {
        userId: link.userId,
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    const futureWindows = windows.filter(window => isFutureOrToday(window.date));
    const availableDates = new Set<string>();

    for (const window of futureWindows) {
      const slots = await this.availableSlots(slug, window.date);
      if (slots.length > 0) {
        availableDates.add(window.date);
      }
    }

    return {
      slug: link.slug,
      hostName: link.user.name,
      availableDates: [...availableDates],
    };
  }

  async availableSlots(slug: string, date: string) {
    const link = await this.db.bookingLink.findUnique({
      where: { slug },
    });

    if (!link || !link.isActive) {
      throw new AppError("NOT_FOUND", "Booking link not found");
    }

    const windows = await this.db.availabilityWindow.findMany({
      where: {
        userId: link.userId,
        date,
      },
      orderBy: { startTime: "asc" },
    });

    const booked = await this.db.booking.findMany({
      where: {
        bookingLinkId: link.id,
        date,
      },
    });

    const taken = new Set(booked.map(item => `${item.startTime}-${item.endTime}`));

    return windows
      .flatMap(window => generateSlots(window.startTime, window.endTime))
      .filter(slot => !taken.has(`${slot.startTime}-${slot.endTime}`))
      .filter(slot => isSlotInFuture(date, slot.startTime));
  }

  async book(input: BookSlotInput) {
    const parsed = bookSlotSchema.parse(input);

    return this.db.$transaction(async tx => {
      const link = await tx.bookingLink.findUnique({
        where: { slug: parsed.slug },
      });

      if (!link || !link.isActive) {
        throw new AppError("NOT_FOUND", "Booking link not found");
      }

      const windows = await tx.availabilityWindow.findMany({
        where: {
          userId: link.userId,
          date: parsed.date,
        },
        orderBy: { startTime: "asc" },
      });

      const matching = windows
        .map(window => ({
          window,
          slot: generateSlots(window.startTime, window.endTime).find(slot => slot.startTime === parsed.startTime),
        }))
        .find(item => item.slot);

      if (!matching?.slot) {
        throw new AppError("VALIDATION_ERROR", "Requested slot is invalid");
      }

      if (!isFutureOrToday(parsed.date) || !isSlotInFuture(parsed.date, parsed.startTime)) {
        throw new AppError("VALIDATION_ERROR", "Requested slot must be in the future");
      }

      try {
        return await tx.booking.create({
          data: {
            bookingLinkId: link.id,
            availabilityWindowId: matching.window.id,
            date: parsed.date,
            startTime: matching.slot.startTime,
            endTime: matching.slot.endTime,
            bookedByName: parsed.bookedByName,
            bookedByEmail: parsed.bookedByEmail,
          },
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
          throw new AppError("CONFLICT", "Slot is no longer available");
        }

        throw error;
      }
    });
  }
}
