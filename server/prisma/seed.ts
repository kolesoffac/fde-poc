/**
 * Deterministic, fully offline seed: 18 hardcoded suppliers, no network calls.
 * Run from `server/`:  tsx prisma/seed.ts
 * Also registered in prisma.config.ts as `migrations.seed` (`prisma db seed`).
 *
 * Stack: Prisma 7.10.1 / @prisma/client 7.10.1 / adapter-better-sqlite3 7.10.1 /
 * TypeScript 5.9.3. Prisma schema must be pushed first (`prisma db push`).
 */
import { prisma } from "../src/db/index.ts";
import { suppliers } from "../src/data/suppliers.ts";

async function main(): Promise<void> {
  // PoC-only: the seed is authoritative and idempotent, so replace all rows.
  await prisma.supplier.deleteMany();
  const { count } = await prisma.supplier.createMany({ data: suppliers });

  const packagingMoscow = suppliers.filter(
    (s) => s.category === "упаковка" && s.region === "Москва",
  ).length;

  console.log(
    `Seeded ${count} suppliers (упаковка/Москва: ${packagingMoscow}). No external calls were made.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
