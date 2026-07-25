import { PrismaClient } from "@/generated/prisma";

import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

let prisma: PrismaClient;

if (globalForPrisma.prisma) {
  prisma = globalForPrisma.prisma;
} else {
  // Try to use DATABASE_URL, fallback to a local file
  const dbUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
  
  const adapter = new PrismaBetterSqlite3({
    url: dbUrl
  });
  
  prisma = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

export { prisma };

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
