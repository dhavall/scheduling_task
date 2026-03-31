import { GraphQLError } from "graphql";
import { ZodError } from "zod";
import { AppError } from "./app-error";

export function toGraphQLError(error: unknown): GraphQLError {
  if (error instanceof GraphQLError) {
    return error;
  }

  if (error instanceof AppError) {
    return new GraphQLError(error.message, {
      extensions: {
        code: error.code,
      },
    });
  }

  if (error instanceof ZodError) {
    return new GraphQLError("Validation failed", {
      extensions: {
        code: "VALIDATION_ERROR",
        issues: error.flatten(),
      },
    });
  }

  if (error instanceof Error) {
    return new GraphQLError(error.message, {
      extensions: {
        code: "INTERNAL_ERROR",
      },
    });
  }

  return new GraphQLError("Internal server error", {
    extensions: {
      code: "INTERNAL_ERROR",
    },
  });
}
