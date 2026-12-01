import type { TSupplier } from '@fde/shared';

/** Structural shape of a Prisma Supplier row used by API serializers. */
export interface SupplierRow {
  id: string;
  name: string;
  category: string;
  region: string;
  city: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  telegram: string | null;
  minOrder: string | null;
  priceRange: string | null;
  certificates: string | null;
  delivery: string | null;
  sourceUrl: string;
  notes: string | null;
  score: number;
  scoreReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Dates become ISO strings so the shared Zod schema works in both layers. */
export function toApiSupplier(row: SupplierRow): TSupplier {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    region: row.region,
    city: row.city,
    website: row.website,
    phone: row.phone,
    email: row.email,
    telegram: row.telegram,
    minOrder: row.minOrder,
    priceRange: row.priceRange,
    certificates: row.certificates,
    delivery: row.delivery,
    sourceUrl: row.sourceUrl,
    notes: row.notes,
    score: row.score,
    scoreReason: row.scoreReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
