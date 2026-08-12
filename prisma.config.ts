import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations run against the DIRECT (non-pooled) connection string.
    // Supabase poolers cannot run DDL. Falls back to DATABASE_URL if
    // DIRECT_URL is not provided.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
