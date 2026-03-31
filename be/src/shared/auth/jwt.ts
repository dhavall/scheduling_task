import jwt, { type JwtPayload } from "jsonwebtoken";
import { ENV } from "../../app/env";
import { AppError } from "../errors/app-error";

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string): JwtPayload | string {
  try {
    return jwt.verify(token, ENV.JWT_SECRET);
  } catch {
    throw new AppError("UNAUTHORIZED", "Unauthorized");
  }
}
