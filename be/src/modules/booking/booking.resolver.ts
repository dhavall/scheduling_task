import type { GraphQLContext } from "../../app/context";
import { BookingService } from "./booking.service";

const bookingService = new BookingService();

export const bookingResolvers = {
  Query: {
    publicBookingPage: async (_parent: unknown, args: { slug: string }) => bookingService.publicBookingPage(args.slug),
    availableSlots: async (_parent: unknown, args: { slug: string; date: string }) =>
      bookingService.availableSlots(args.slug, args.date),
  },
  Mutation: {
    bookSlot: async (
      _parent: unknown,
      args: { input: { slug: string; date: string; startTime: string; bookedByName: string; bookedByEmail: string } },
      _context: GraphQLContext,
    ) => bookingService.book(args.input),
  },
};
