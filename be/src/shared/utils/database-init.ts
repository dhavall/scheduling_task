import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Database } from "bun:sqlite";
import { ENV } from "../../app/env";

const schemaSql = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "AvailabilityWindow" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "AvailabilityWindow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "BookingLink" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "BookingLink_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Booking" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "bookingLinkId" TEXT NOT NULL,
  "availabilityWindowId" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "startTime" TEXT NOT NULL,
  "endTime" TEXT NOT NULL,
  "bookedByName" TEXT NOT NULL,
  "bookedByEmail" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Booking_bookingLinkId_fkey" FOREIGN KEY ("bookingLinkId") REFERENCES "BookingLink" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Booking_availabilityWindowId_fkey" FOREIGN KEY ("availabilityWindowId") REFERENCES "AvailabilityWindow" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE INDEX IF NOT EXISTS "AvailabilityWindow_userId_date_idx" ON "AvailabilityWindow"("userId", "date");
CREATE UNIQUE INDEX IF NOT EXISTS "BookingLink_userId_key" ON "BookingLink"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "BookingLink_slug_key" ON "BookingLink"("slug");
CREATE INDEX IF NOT EXISTS "Booking_bookingLinkId_date_idx" ON "Booking"("bookingLinkId", "date");
CREATE UNIQUE INDEX IF NOT EXISTS "Booking_bookingLinkId_date_startTime_endTime_key" ON "Booking"("bookingLinkId", "date", "startTime", "endTime");
`;

function resolveSqlitePath(url: string) {
  if (!url.startsWith("file:")) {
    throw new Error(`Unsupported DATABASE_URL: ${url}`);
  }

  const relativePath = url.slice("file:".length).replace(/^\/+/, "");
  return resolve(process.cwd(), relativePath);
}

export function ensureDatabaseSchema() {
  const filePath = resolveSqlitePath(ENV.DATABASE_URL);
  mkdirSync(dirname(filePath), { recursive: true });

  const database = new Database(filePath, { create: true });
  database.exec(schemaSql);
  database.close();

  return filePath;
}

if (import.meta.main) {
  const filePath = ensureDatabaseSchema();
  console.log(`SQLite schema ready at ${filePath}`);
}
