import type { FastifyInstance } from 'fastify';
import type { JobController } from '../controllers/job.controller';

export function registerJobRoutes(app: FastifyInstance, controller: JobController): void {
  app.get('/v1/jobs/:id', {
    schema: {
      description: 'Get the current status and progress of a workflow execution job.',
      tags: ['Jobs'],
      summary: 'Get job status',
      operationId: 'getJob',
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', description: 'Job UUID', example: '550e8400-e29b-41d4-a716-446655440000' },
        },
      },
      response: {
        200: {
          description: 'Job status information',
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['pending', 'running', 'completed', 'failed'] },
            progress: { type: 'integer', minimum: 0, maximum: 100 },
            currentTask: { type: 'string', nullable: true },
            error: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            completedAt: { type: 'string', format: 'date-time' },
          },
          example: {
            id: '550e8400-e29b-41d4-a716-446655440000',
            status: 'running',
            progress: 42,
            currentTask: 'image.generate',
            createdAt: '2026-07-14T21:00:00.000Z',
            updatedAt: '2026-07-14T21:01:00.000Z',
          },
        },
        404: {
          description: 'Job not found',
          type: 'object',
          properties: {
            type: { type: 'string' },
            title: { type: 'string' },
            status: { type: 'integer' },
            detail: { type: 'string' },
            instance: { type: 'string' },
          },
          example: {
            type: 'https://creative-engine.dev/errors/not-found',
            title: 'Not Found',
            status: 404,
            detail: 'Job 550e8400-e29b-41d4-a716-446655440000 not found',
            instance: '/v1/jobs/550e8400-e29b-41d4-a716-446655440000',
          },
        },
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await controller.findById(id, reply);
  });
}
