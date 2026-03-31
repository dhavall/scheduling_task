import { AppError } from "../../shared/errors/app-error";
import type { GraphQLContext } from "../../app/context";
import { AuthService } from "./auth.service";

const authService = new AuthService();

export const authResolvers = {
  Query: {
    me: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) {
        throw new AppError("UNAUTHORIZED", "Unauthorized");
      }

      return authService.getMe(context.user.id);
    },
  },
  Mutation: {
    signUp: async (_parent: unknown, args: { input: { name: string; email: string; password: string } }) =>
      authService.signUp(args.input),
    login: async (_parent: unknown, args: { input: { email: string; password: string } }) =>
      authService.login(args.input),
  },
};
