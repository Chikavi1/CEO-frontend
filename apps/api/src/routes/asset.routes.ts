import type { FastifyInstance } from 'fastify';
import type { AssetController } from '../controllers/asset.controller';

export function registerAssetRoutes(app: FastifyInstance, controller: AssetController): void {
  app.get('/v1/jobs/:id/assets', {
    schema: {
      description: 'Retrieve all generated assets for a job, organized by type (images, videos, documents, etc.).',
      tags: ['Assets'],
      summary: 'List job assets',
      operationId: 'listJobAssets',
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', description: 'Job UUID', example: '550e8400-e29b-41d4-a716-446655440000' },
        },
      },
      response: {
        200: {
          description: 'Asset collection',
          type: 'object',
          properties: {
            images: { type: 'array', items: { type: 'string' } },
            videos: { type: 'array', items: { type: 'string' } },
            documents: { type: 'array', items: { type: 'string' } },
            thumbnails: { type: 'array', items: { type: 'string' } },
            audio: { type: 'array', items: { type: 'string' } },
            metadata: { type: 'array', items: { type: 'object' } },
          },
          example: {
            images: ['/workspace/jobs/uuid/assets/slide-00.png', '/workspace/jobs/uuid/assets/slide-01.png'],
            videos: ['/workspace/jobs/uuid/hyperframes/output.mp4'],
            documents: ['/workspace/jobs/uuid/hyperframes/index.html', '/workspace/jobs/uuid/hyperframes/styles.css'],
            thumbnails: [],
            audio: [],
            metadata: [{ path: '/workspace/jobs/uuid/output', type: 'output-directory' }],
          },
        },
        404: { description: 'Job not found', type: 'object' },
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await controller.listByJob(id, reply);
  });
}
