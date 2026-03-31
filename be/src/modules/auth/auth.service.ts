import type { PrismaClient } from "@prisma/client";
import { AppError } from "../../shared/errors/app-error";
import { signToken } from "../../shared/auth/jwt";
import { hashPassword, verifyPassword } from "../../shared/auth/password";
import { prisma } from "../../shared/utils/prisma";
import { loginSchema, signUpSchema, type LoginInput, type SignUpInput } from "./auth.schemas";

export class AuthService {
  constructor(private readonly db: PrismaClient = prisma) {}

  async signUp(input: SignUpInput) {
    const parsed = signUpSchema.parse(input);

    const existing = await this.db.user.findUnique({
      where: { email: parsed.email },
    });

    if (existing) {
      throw new AppError("CONFLICT", "Email already in use");
    }

    const passwordHash = await hashPassword(parsed.password);

    const user = await this.db.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        passwordHash,
      },
    });

    return {
      user,
      token: signToken(user.id),
    };
  }

  async login(input: LoginInput) {
    const parsed = loginSchema.parse(input);

    const user = await this.db.user.findUnique({
      where: { email: parsed.email },
    });

    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid credentials");
    }

    const isValid = await verifyPassword(parsed.password, user.passwordHash);
    if (!isValid) {
      throw new AppError("UNAUTHORIZED", "Invalid credentials");
    }

    return {
      user,
      token: signToken(user.id),
    };
  }

  async getMe(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError("UNAUTHORIZED", "Unauthorized");
    }

    return user;
  }
}
