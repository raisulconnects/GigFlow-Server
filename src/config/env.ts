import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const booleanFromString = z
  .string()
  .transform((value) => value.toLowerCase() === "true");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  API_BASE_URL: z.string().url().default("http://localhost:5000"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().optional(),

  JWT_ACCESS_SECRET: z
    .string()
    .min(16, "JWT_ACCESS_SECRET must be at least 16 characters"),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default("15m"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, "JWT_REFRESH_SECRET must be at least 16 characters"),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default("7d"),

  REFRESH_COOKIE_NAME: z.string().min(1).default("gigflow_refresh"),
  REFRESH_COOKIE_MAX_AGE: z.coerce.number().int().positive().default(604800),
  REFRESH_COOKIE_SECURE: booleanFromString.default(() => false),
  REFRESH_COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]).default("lax"),

  CLIENT_URL: z.string().default("http://localhost:3000"),

  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  console.error(
    "❌ Invalid environment configuration. Please check your .env file:\n" + issues,
  );
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";
export const isDevelopment = env.NODE_ENV === "development";
