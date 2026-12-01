import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import { createApp } from './app.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, '../../client/dist');

const app = createApp();

// One process serves the built SPA and the API from the same port.
await app.register(fastifyStatic, { root: clientDist, prefix: '/' });

// Unknown non-API paths go to index.html so client-side routing works.
app.setNotFoundHandler((request, reply) => {
  if (request.url.startsWith('/api/')) {
    return reply.code(404).send({ error: 'Маршрут не найден' });
  }
  return reply.type('text/html').sendFile('index.html');
});

const port = Number(process.env.PORT || 3000);
await app.listen({ host: '0.0.0.0', port });
console.log(`Server running on http://localhost:${port}`);
