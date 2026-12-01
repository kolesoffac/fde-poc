import { SearchRequestSchema } from '@fde/shared';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../db/index.ts';
import { extractor } from '../services/extract/Extractor.ts';
import type { SupplierInput } from '../services/extract/Extractor.ts';
import { searchProvider } from '../services/search/SearchProvider.ts';
import { scoreSupplier } from '../services/scoring/index.ts';
import type { ScoreResult } from '../services/scoring/index.ts';
import { toApiSupplier } from '../services/serialize.ts';
import { sendValidationError } from './validation.ts';

function persistedData(input: SupplierInput, scoring: ScoreResult) {
  return {
    name: input.name,
    category: input.category,
    region: input.region,
    city: input.city,
    website: input.website,
    phone: input.phone,
    email: input.email,
    telegram: input.telegram,
    minOrder: input.minOrder,
    priceRange: input.priceRange,
    certificates: input.certificates,
    delivery: input.delivery,
    sourceUrl: input.sourceUrl,
    notes: input.notes,
    score: scoring.score,
    scoreReason: scoring.scoreReason,
  };
}

export async function searchRoutes(app: FastifyInstance): Promise<void> {
  app.post('/search', async (request, reply) => {
    const parsed = SearchRequestSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const { category, region, filters } = parsed.data;

    try {
      const snippets = await searchProvider.search(category, region, filters);
      const extracted = await extractor.extract(snippets);

      const scored = extracted.map((input) => ({
        input,
        scoring: scoreSupplier(input, { region }),
      }));

      const saved = await Promise.all(
        scored.map(({ input, scoring }) =>
          prisma.supplier.upsert({
            where: { id: input.id },
            create: persistedData(input, scoring),
            update: persistedData(input, scoring),
          }),
        ),
      );

      const suppliers = saved
        .map(toApiSupplier)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ru'));

      return reply.send({ suppliers });
    } catch (error) {
      request.log.error(error);
      return reply.code(500).send({ error: 'Внутренняя ошибка сервера' });
    }
  });
}
