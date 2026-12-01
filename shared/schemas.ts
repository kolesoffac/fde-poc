import { z } from 'zod';

/** Values offered by the search form and accepted by POST /api/search. */
export const CATEGORIES = ['упаковка', 'ингредиенты', 'готовая продукция'] as const;
export const REGIONS = ['Москва', 'Санкт-Петербург', 'Екатеринбург'] as const;

export const SearchFiltersSchema = z.object({
  hasCertificates: z.boolean().optional(),
  deliveryOnly: z.boolean().optional(),
});

export const SearchRequestSchema = z.object({
  category: z.enum(CATEGORIES),
  region: z.enum(REGIONS),
  filters: SearchFiltersSchema.default({}),
});

export const SupplierSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  region: z.string(),
  city: z.string().nullable(),
  website: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  telegram: z.string().nullable(),
  minOrder: z.string().nullable(),
  priceRange: z.string().nullable(),
  certificates: z.string().nullable(),
  delivery: z.string().nullable(),
  sourceUrl: z.string(),
  notes: z.string().nullable(),
  score: z.number(),
  scoreReason: z.string().nullable(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const SearchResponseSchema = z.object({
  suppliers: z.array(SupplierSchema),
});

export const SupplierQuerySchema = z.object({
  category: z.string().optional(),
  region: z.string().optional(),
  minScore: z.coerce.number().int().nonnegative().optional(),
});

export type TSearchFilters = z.infer<typeof SearchFiltersSchema>;
export type TSearchRequest = z.infer<typeof SearchRequestSchema>;
export type TSupplier = z.infer<typeof SupplierSchema>;
export type TSearchResponse = z.infer<typeof SearchResponseSchema>;
