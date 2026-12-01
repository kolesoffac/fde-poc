import type { FastifyReply } from 'fastify';
import type { ZodError } from 'zod';

/** 400 with field-level Zod messages only — no stack, no internal data. */
export function sendValidationError(reply: FastifyReply, error: ZodError) {
  return reply.code(400).send({
    error: 'Некорректные параметры запроса',
    details: error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    })),
  });
}
