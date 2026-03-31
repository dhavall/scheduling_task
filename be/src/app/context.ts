import type { JwtPayload } from "jsonwebtoken";
import { AppError } from "../shared/errors/app-error";
import { verifyToken } from "../shared/auth/jwt";

export type AuthenticatedUser = {
  id: string;
};

export type GraphQLContext = {
  user: AuthenticatedUser | null;
};

export async function createContext(request: Request): Promise<GraphQLContext> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return { user: null };
  }

  const token = authHeader.slice("Bearer ".length);

  try {
    const payload = verifyToken(token) as JwtPayload;
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw new AppError("UNAUTHORIZED", "Unauthorized");
    }

    return {
      user: {
        id: payload.sub,
      },
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("UNAUTHORIZED", "Unauthorized");
  }
}
