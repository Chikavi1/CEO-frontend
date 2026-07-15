import { v4 as uuid } from 'uuid';
import type { FastifyReply } from 'fastify';
import { ValidationError } from '@creative-engine/shared';
import type { PublishProvider } from '@creative-engine/shared';
import { PUBLISH_PLATFORMS } from '@creative-engine/shared';

export class PublicationController {
  private readonly publishProvider?: PublishProvider;

  constructor(publishProvider?: PublishProvider) {
    this.publishProvider = publishProvider;
  }

  async create(body: unknown, reply: FastifyReply): Promise<void> {
    const input = body as { assetId?: string; platform?: string; caption?: string; tags?: string[] };

    if (!input.assetId || typeof input.assetId !== 'string') {
      throw new ValidationError({ assetId: ['Asset ID is required'] });
    }
    if (!input.platform || !PUBLISH_PLATFORMS.includes(input.platform as typeof PUBLISH_PLATFORMS[number])) {
      throw new ValidationError({ platform: [`Platform must be one of: ${PUBLISH_PLATFORMS.join(', ')}`] });
    }

    const now = new Date().toISOString();

    if (this.publishProvider) {
      const result = await this.publishProvider.publish({
        assetId: input.assetId,
        platform: input.platform as typeof PUBLISH_PLATFORMS[number],
        caption: input.caption,
        tags: input.tags,
      });
      await reply.code(201).send(result);
      return;
    }

    // Mock response when no provider is configured
    await reply.code(201).send({
      id: uuid(),
      assetId: input.assetId,
      platform: input.platform,
      status: 'published',
      url: `https://${input.platform}.com/mock/${input.assetId}`,
      publishedAt: now,
      createdAt: now,
    });
  }
}
