import { defineConfig, env } from "prisma/config";

process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx --env-file=.env scripts/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
