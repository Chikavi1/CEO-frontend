import type { FastifyInstance } from 'fastify';

export function registerHealthRoutes(app: FastifyInstance): void {
  app.get('/health', {
    schema: {
      description: 'Health check endpoint',
      tags: ['Health'],
      summary: 'Check API health',
      operationId: 'getHealth',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['ok'], description: 'Service status' },
            version: { type: 'string', description: 'API version' },
            uptime: { type: 'number', description: 'Server uptime in seconds' },
            timestamp: { type: 'string', format: 'date-time', description: 'Current server time' },
          },
          example: {
            status: 'ok',
            version: '1.0.0',
            uptime: 3600,
            timestamp: '2026-07-14T21:00:00.000Z',
          },
        },
      },
    },
  }, async (_request, reply) => {
    await reply.code(200).send({
      status: 'ok',
      version: '1.0.0',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });
}
