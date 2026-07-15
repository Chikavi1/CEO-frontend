import type { FastifyInstance } from 'fastify';
import type { PlanController } from '../controllers/plan.controller';

export function registerPlanRoutes(app: FastifyInstance, controller: PlanController): void {
  app.post('/v1/plans', {
    schema: {
      description: 'Generate an execution plan (DAG) from a content goal. The planner analyzes the goal using an LLM and returns a directed acyclic graph of tasks to execute.',
      tags: ['Plans'],
      summary: 'Generate an execution plan',
      operationId: 'createPlan',
      body: {
        type: 'object',
        required: ['goal'],
        properties: {
          goal: { type: 'string', minLength: 1, maxLength: 1000, description: 'Content creation goal' },
        },
        example: { goal: 'Create a LinkedIn carousel announcing Nuuk AI' },
      },
      response: {
        201: {
          description: 'Execution plan generated',
          type: 'object',
          properties: {
            objective: { type: 'string' },
            platform: { type: 'string', enum: ['linkedin', 'instagram', 'twitter'] },
            deliverables: { type: 'array', items: { type: 'string' } },
            nodes: { type: 'array', items: { type: 'object' } },
            estimatedOutputs: { type: 'array', items: { type: 'string' } },
          },
          example: {
            objective: 'Create a LinkedIn carousel announcing Nuuk AI',
            platform: 'linkedin',
            deliverables: ['5 slides', 'rendered video'],
            nodes: [
              { id: 'research', type: 'research.web', dependsOn: [] },
              { id: 'copy', type: 'copy.generate', dependsOn: ['research'] },
              { id: 'images', type: 'image.generate', dependsOn: ['copy'] },
              { id: 'layout', type: 'layout.hyperframes', dependsOn: ['copy', 'images'] },
              { id: 'qa', type: 'qa.layout', dependsOn: ['layout'] },
              { id: 'export', type: 'export.collect', dependsOn: ['qa'] },
            ],
            estimatedOutputs: ['slide-00.png', 'slide-01.png', 'output.mp4'],
          },
        },
        400: { description: 'Validation error', type: 'object', additionalProperties: true },
         502: { description: 'Provider error (e.g. OpenAI)', type: 'object', additionalProperties: true },
      },
    },
  }, async (request, reply) => {
    await controller.create(request.body, reply);
  });
}
