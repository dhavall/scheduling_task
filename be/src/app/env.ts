import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z.string().min(1, "JWT_EXPIRES_IN is required"),
  PORT: z
    .string()
    .optional()
    .default("4000")
    .transform(value => {
      const port = Number(value);
      if (!Number.isInteger(port) || port <= 0) {
        throw new Error("PORT must be a positive integer");
      }
      return port;
    }),
});

export const parseEnv = (env: NodeJS.ProcessEnv) => envSchema.parse(env);
export const ENV = parseEnv(process.env);

export type AppEnv = typeof ENV;
