import { SupplierQuerySchema } from '@fde/shared';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../db/index.ts';
import { toApiSupplier } from '../services/serialize.ts';
import { sendValidationError } from './validation.ts';

interface SupplierWhere {
  category?: string;
  region?: string;
  score?: { gte: number };
}

export async function supplierRoutes(app: FastifyInstance): Promise<void> {
  app.get('/suppliers', async (request, reply) => {
    const parsed = SupplierQuerySchema.safeParse(request.query);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const where: SupplierWhere = {};
    if (parsed.data.category) where.category = parsed.data.category;
    if (parsed.data.region) where.region = parsed.data.region;
    if (parsed.data.minScore !== undefined) where.score = { gte: parsed.data.minScore };

    const rows = await prisma.supplier.findMany({ where, orderBy: { score: 'desc' } });
    return reply.send({ suppliers: rows.map(toApiSupplier) });
  });

  app.get('/suppliers/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const row = await prisma.supplier.findUnique({ where: { id } });
    if (!row) return reply.code(404).send({ error: 'Поставщик не найден' });
    return reply.send(toApiSupplier(row));
  });
}
