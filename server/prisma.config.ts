// Prisma 7.10.1 (stable) CLI config. Prisma auto-detects this file from `server/`.
// Keep `prisma` / `@prisma/client` / `@prisma/adapter-better-sqlite3` pinned to 7.10.1.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";
import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Fallback for the monorepo layout: `npm run ...` may be invoked from the repo root,
// while `prisma.config.ts` lives in `server/`. dotenv never overrides already set vars.
loadEnv({ path: path.resolve(here, "../.env") });

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // .env.example: DATABASE_URL="file:./dev.db"
    // Prisma resolves this relative to the schema directory (server/prisma/dev.db).
    url: env("DATABASE_URL"),
  },
  migrations: {
    // Seed is a plain TS script; no network calls, fully hardcoded data.
    seed: "tsx prisma/seed.ts",
  },
});
