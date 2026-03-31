import { AppError } from "../../shared/errors/app-error";
import type { GraphQLContext } from "../../app/context";
import { AvailabilityService } from "./availability.service";

const availabilityService = new AvailabilityService();

export const availabilityResolvers = {
  Query: {
    dashboardOverview: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) {
        throw new AppError("UNAUTHORIZED", "Unauthorized");
      }

      return availabilityService.getDashboardOverview(context.user.id);
    },
    availabilityWindowSlots: async (
      _parent: unknown,
      args: { availabilityWindowId: string },
      context: GraphQLContext,
    ) => {
      if (!context.user) {
        throw new AppError("UNAUTHORIZED", "Unauthorized");
      }

      return availabilityService.getAvailabilityWindowSlots(context.user.id, args.availabilityWindowId);
    },
  },
  Mutation: {
    createAvailability: async (
      _parent: unknown,
      args: { input: { date: string; startTime: string; endTime: string } },
      context: GraphQLContext,
    ) => {
      if (!context.user) {
        throw new AppError("UNAUTHORIZED", "Unauthorized");
      }

      return availabilityService.createAvailability(context.user.id, args.input);
    },
  },
};
