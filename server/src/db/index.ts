/**
 * Single Prisma client for the Fastify server and the seed script.
 * Stack (pin exactly): prisma 7.10.1, @prisma/client 7.10.1,
 * @prisma/adapter-better-sqlite3 7.10.1, better-sqlite3 (peer),
 * TypeScript 5.9.3. NOT Prisma 8.0.0-rc.
 *
 * Prisma 7 requires an explicit driver adapter and a generated client:
 *   prisma generate --config prisma.config.ts   (output: src/generated/prisma)
 * Run `prisma db push` (or `prisma migrate dev`) once against the same DATABASE_URL
 * before starting the server.
 */
import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
// Generated client; importFileExtension = "ts" in schema.prisma.
import { PrismaClient } from "../generated/prisma/client.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

// dotenv/config reads .env from cwd; fallback to the monorepo root .env.
// dotenv never overrides variables that are already set.
loadEnv({ path: path.resolve(here, "../../../.env") });

/** `server/` — the directory Prisma 7 CLI resolves a relative `file:` URL against. */
const PRISMA_DIR = path.resolve(here, "../..");

/**
 * Keep runtime and Prisma CLI pointed at the SAME file regardless of cwd:
 * CLI resolves a relative `file:` URL against prisma.config.ts (`server/`), while
 * the better-sqlite3 adapter would otherwise resolve it against process.cwd().
 */
export function resolveDatabaseUrl(raw: string = process.env.DATABASE_URL ?? "file:./dev.db"): string {
  if (!raw.startsWith("file:")) return raw;
  const file = raw.slice("file:".length);
  return `file:${path.isAbsolute(file) ? file : path.resolve(PRISMA_DIR, file)}`;
}

const adapter = new PrismaBetterSqlite3({ url: resolveDatabaseUrl() });

export const prisma = new PrismaClient({ adapter });
