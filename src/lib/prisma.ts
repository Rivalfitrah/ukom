// lib/prisma.ts
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../prisma/generated/client/client";

const databaseUrl = process.env.DATABASE_URL;

const adapter = databaseUrl
  ? new PrismaMariaDb(databaseUrl)
  : new PrismaMariaDb({
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      connectionLimit: 5,
    });

if (
  !databaseUrl &&
  (!process.env.DATABASE_HOST ||
    !process.env.DATABASE_USER ||
    !process.env.DATABASE_PASSWORD ||
    !process.env.DATABASE_NAME)
) {
  throw new Error(
    "Missing database config. Set DATABASE_URL or DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD, and DATABASE_NAME."
  );
}

const prisma = new PrismaClient({ adapter });

export { prisma };