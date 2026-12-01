import type { Snippet } from '../search/SearchProvider.ts';
import { normalizeRegion } from '../scoring/index.ts';

/** A normalized supplier ready to be scored and persisted. */
export type SupplierInput = Snippet;

/**
 * Extension point. A future LlmExtractor can turn arbitrary snippets into
 * SupplierInput objects with a language model; the route contract stays the same.
 * NO real LLM/network calls are made in this PoC.
 */
export interface Extractor {
  extract(snippets: Snippet[]): Promise<SupplierInput[]>;
}

function clean(value: string | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Deterministic extractor: trims fields and removes duplicates by
 * (category, name, sourceUrl). Later: LlmExtractor behind the Extractor interface.
 */
export class HardcodedExtractor implements Extractor {
  async extract(snippets: Snippet[]): Promise<SupplierInput[]> {
    const seen = new Set<string>();
    const result: SupplierInput[] = [];

    for (const snippet of snippets) {
      const input: SupplierInput = {
        ...snippet,
        name: clean(snippet.name) ?? '',
        category: clean(snippet.category) ?? '',
        region: clean(snippet.region) ?? '',
        city: clean(snippet.city),
        website: clean(snippet.website),
        phone: clean(snippet.phone),
        email: clean(snippet.email),
        telegram: clean(snippet.telegram),
        minOrder: clean(snippet.minOrder),
        priceRange: clean(snippet.priceRange),
        certificates: clean(snippet.certificates),
        delivery: clean(snippet.delivery),
        sourceUrl: clean(snippet.sourceUrl) ?? '',
        notes: clean(snippet.notes),
      };

      const key = [
        normalizeRegion(input.category),
        normalizeRegion(input.name),
        input.sourceUrl.toLowerCase().replace(/\/+$/, ''),
      ].join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(input);
    }

    return result;
  }
}

export const extractor: Extractor = new HardcodedExtractor();
