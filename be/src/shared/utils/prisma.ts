import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { ENV } from "../../app/env";

function resolveDatasourceUrl(url: string) {
  if (!url.startsWith("file:")) {
    return url;
  }

  const relativePath = url.slice("file:".length).replace(/^\/+/, "");
  const absolutePath = resolve(process.cwd(), relativePath).replace(/\\/g, "/");
  return `file:${absolutePath}`;
}

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolveDatasourceUrl(ENV.DATABASE_URL),
      },
    },
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
