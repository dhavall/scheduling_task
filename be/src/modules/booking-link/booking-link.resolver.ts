import { AppError } from "../../shared/errors/app-error";
import type { GraphQLContext } from "../../app/context";
import { BookingLinkService } from "./booking-link.service";

const bookingLinkService = new BookingLinkService();

export const bookingLinkResolvers = {
  Mutation: {
    generateBookingLink: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) {
        throw new AppError("UNAUTHORIZED", "Unauthorized");
      }

      return bookingLinkService.generateForUser(context.user.id);
    },
  },
};
