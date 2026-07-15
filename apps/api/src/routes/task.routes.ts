import type { FastifyInstance } from 'fastify';
import type { TaskController } from '../controllers/task.controller';

const TASK_EXAMPLE_PARAMS = {
  goal: 'AI in healthcare',
  platform: 'linkedin',
  slideCount: 3,
  style: 'minimal',
  brand: { name: 'Nuuk', primaryColor: '#000000', secondaryColor: '#ffffff' },
};

export function registerTaskRoutes(app: FastifyInstance, controller: TaskController): void {
  app.post('/v1/tasks', {
    schema: {
      description: 'Execute a single isolated task. Each task is self-contained and reusable across workflows. Supported types: copy.generate, image.generate, image.edit, image.upscale, layout.hyperframes, layout.export, video.generate, video.trim, video.crop, video.subtitles, video.voice, audio.tts, qa.layout, qa.image, qa.video, research.web, research.company, export.collect.',
      tags: ['Tasks'],
      summary: 'Execute a single task',
      operationId: 'executeTask',
      body: {
        type: 'object',
        required: ['type'],
        properties: {
          type: { type: 'string', description: 'Task type identifier', example: 'copy.generate' },
          parameters: {
            type: 'object',
            description: 'Task-specific parameters',
            example: TASK_EXAMPLE_PARAMS,
          },
        },
      },
      response: {
        201: {
          description: 'Task executed successfully',
          type: 'object',
          properties: {
            jobId: { type: 'string', format: 'uuid' },
            taskId: { type: 'string' },
            status: { type: 'string', enum: ['completed', 'failed'] },
            output: { type: 'object' },
            assets: { type: 'array', items: { type: 'string' } },
            metrics: {
              type: 'object',
              properties: {
                durationMs: { type: 'number' },
                tokensUsed: { type: 'number' },
              },
            },
          },
          example: {
            jobId: '550e8400-e29b-41d4-a716-446655440000',
            taskId: 'copy.generate',
            status: 'completed',
            output: { slides: [{ index: 0, title: 'The Future of AI', body: '...', imagePrompt: '...' }] },
            assets: [],
            metrics: { durationMs: 1234, tokensUsed: 567 },
          },
        },
        400: { description: 'Validation error', type: 'object', additionalProperties: true },
         502: { description: 'Provider error', type: 'object', additionalProperties: true },
      },
    },
  }, async (request, reply) => {
    await controller.execute(request.body, reply);
  });
}
