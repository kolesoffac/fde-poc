/**
 * Deterministic scoring — no LLM, no external calls.
 * Formula (fixed contract): +3 phone or email, +1 website, +3 normalized region
 * match, +2 certificates, +1 minOrder, +1 sourceUrl. Maximum score is 11.
 */

export interface ScorableSupplier {
  region: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  certificates?: string | null;
  minOrder?: string | null;
  sourceUrl?: string | null;
}

export interface ScoreQuery {
  region: string;
}

export interface ScoreResult {
  score: number;
  scoreReason: string;
}

function filled(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Case/ё/space/hyphen-insensitive comparison ("СПб" == "Санкт-Петербург"). */
export function normalizeRegion(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[\s-]+/g, '');
  if (normalized === 'спб') return 'санктпетербург';
  if (normalized === 'мск') return 'москва';
  return normalized;
}

export function scoreSupplier(supplier: ScorableSupplier, query: ScoreQuery): ScoreResult {
  const contributions: string[] = [];
  let score = 0;

  if (filled(supplier.phone) || filled(supplier.email)) {
    score += 3;
    contributions.push('контакты (телефон или email)');
  }
  if (filled(supplier.website)) {
    score += 1;
    contributions.push('указан сайт');
  }
  if (normalizeRegion(supplier.region) === normalizeRegion(query.region)) {
    score += 3;
    contributions.push('совпадение региона с запросом');
  }
  if (filled(supplier.certificates)) {
    score += 2;
    contributions.push('указаны сертификаты');
  }
  if (filled(supplier.minOrder)) {
    score += 1;
    contributions.push('указан минимальный заказ');
  }
  if (filled(supplier.sourceUrl)) {
    score += 1;
    contributions.push('указан источник данных');
  }

  const scoreReason = contributions.length
    ? `Оценка ${score}/11: ${contributions.join(', ')}.`
    : 'Недостаточно данных для оценки.';

  return { score, scoreReason };
}
