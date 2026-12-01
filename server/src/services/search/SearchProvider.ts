import type { TSearchFilters } from '@fde/shared';
import { prisma } from '../../db/index.ts';
import { normalizeRegion } from '../scoring/index.ts';

/** A raw search result: what a provider returns before extraction/normalization. */
export interface Snippet {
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
}

/**
 * Extension point. A future TavilySearchProvider can implement the same method
 * by calling an external search API; routes and UI would not change.
 * NO real network calls are made in this PoC.
 */
export interface SearchProvider {
  search(category: string, region: string, filters: TSearchFilters): Promise<Snippet[]>;
}

function filled(value: string | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Reads the seeded SQLite database through Prisma and applies the request filters.
 * Later: replace with TavilySearchProvider behind the SearchProvider interface.
 */
export class HardcodedSearchProvider implements SearchProvider {
  async search(category: string, region: string, filters: TSearchFilters): Promise<Snippet[]> {
    const rows = await prisma.supplier.findMany({ orderBy: { score: 'desc' } });

    return rows
      .filter((row) => normalizeRegion(row.category) === normalizeRegion(category))
      .filter((row) => normalizeRegion(row.region) === normalizeRegion(region))
      .filter((row) => !filters.hasCertificates || filled(row.certificates))
      .filter((row) => !filters.deliveryOnly || filled(row.delivery))
      .map((row) => ({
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
      }));
  }
}

export const searchProvider: SearchProvider = new HardcodedSearchProvider();
