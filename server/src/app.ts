import Fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { healthRoutes } from './routes/health.ts';
import { searchRoutes } from './routes/search.ts';
import { supplierRoutes } from './routes/suppliers.ts';

/**
 * Build the API application without listening. Used by index.ts (production /
 * dev) and by scripts/smoke.mjs (fastify.inject, no network, no port).
 */
export function createApp(): FastifyInstance {
  const app = Fastify({ logger: false });

  app.register(healthRoutes, { prefix: '/api' });
  app.register(searchRoutes, { prefix: '/api' });
  app.register(supplierRoutes, { prefix: '/api' });

  // The SPA-aware not-found handler is installed once by the entrypoint
  // (server/src/index.ts), after @fastify/static is registered. Fastify forbids
  // setting it twice on the same root prefix.
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    return reply.code(500).send({ error: 'Внутренняя ошибка сервера' });
  });

  return app;
}
