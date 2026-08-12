import { env, isProduction } from "./config/env";
import { createApp } from "./app";
import { prisma } from "./lib/prisma";

const app = createApp();

const server = app.listen(env.PORT, () => {
  if (isProduction) {
    console.log(`GigFlow API listening on ${env.API_BASE_URL}`);
  } else {
    console.log(`GigFlow API listening on http://localhost:${env.PORT}`);
  }
  console.log(`API docs available at http://localhost:${env.PORT}/api/docs`);
});

async function checkDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("Database connection verified.");
  } catch (error) {
    console.warn("Warning: database connection could not be verified on startup.");
  }
}

void checkDatabaseConnection();

async function shutdown(signal: string) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  const forceExit = setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10_000);
  forceExit.unref();
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
