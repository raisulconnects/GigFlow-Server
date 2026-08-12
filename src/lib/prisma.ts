import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { env } from "../config/env";

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 10,
});

export const prisma = new PrismaClient({ adapter });

export type PrismaTransaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
