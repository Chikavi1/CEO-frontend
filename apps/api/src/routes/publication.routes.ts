import type { FastifyInstance } from 'fastify';
import type { PublicationController } from '../controllers/publication.controller';

export function registerPublicationRoutes(app: FastifyInstance, controller: PublicationController): void {
  app.post('/v1/publications', {
    schema: {
      description: 'Publish a generated asset to a social media platform. Publishing is a separate bounded context from content generation. Future implementations will support LinkedIn, Instagram, Facebook, TikTok, X, and YouTube providers.',
      tags: ['Publications'],
      summary: 'Publish an asset to a social platform',
      operationId: 'createPublication',
      body: {
        type: 'object',
        required: ['assetId', 'platform'],
        properties: {
          assetId: { type: 'string', description: 'Asset identifier (path or UUID)' },
          platform: { type: 'string', enum: ['linkedin', 'instagram', 'facebook', 'tiktok', 'x', 'youtube'], description: 'Target platform' },
          scheduleAt: { type: 'string', format: 'date-time', description: 'Optional scheduled publish time' },
          caption: { type: 'string', description: 'Post caption or message' },
          tags: { type: 'array', items: { type: 'string' }, description: 'Hashtags or keywords' },
        },
        example: {
          assetId: 'slide-00.png',
          platform: 'linkedin',
          caption: 'Check out our latest insights on AI in healthcare!',
          tags: ['AI', 'healthcare', 'innovation'],
        },
      },
      response: {
        201: {
          description: 'Publication created',
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            assetId: { type: 'string' },
            platform: { type: 'string' },
            status: { type: 'string', enum: ['pending', 'published', 'failed'] },
            url: { type: 'string' },
            publishedAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
          },
          example: {
            id: '550e8400-e29b-41d4-a716-446655440000',
            assetId: 'slide-00.png',
            platform: 'linkedin',
            status: 'published',
            url: 'https://linkedin.com/posts/nuuk-ai',
            publishedAt: '2026-07-14T21:00:00.000Z',
            createdAt: '2026-07-14T21:00:00.000Z',
          },
        },
        400: { description: 'Validation error', type: 'object', additionalProperties: true },
      },
    },
  }, async (request, reply) => {
    await controller.create(request.body, reply);
  });
}
