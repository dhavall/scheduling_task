import type { PrismaClient } from "@prisma/client";
import { customAlphabet } from "nanoid";
import { prisma } from "../../shared/utils/prisma";

const createSlug = customAlphabet("abcdefghijkmnopqrstuvwxyz23456789", 10);

export class BookingLinkService {
  constructor(private readonly db: PrismaClient = prisma) {}

  async generateForUser(userId: string) {
    const existing = await this.db.bookingLink.findUnique({
      where: { userId },
    });

    if (existing) {
      return existing;
    }

    return this.db.bookingLink.create({
      data: {
        userId,
        slug: createSlug(),
        isActive: true,
      },
    });
  }
}
