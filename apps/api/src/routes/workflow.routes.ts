import type { FastifyInstance } from 'fastify';
import type { WorkflowController } from '../controllers/workflow.controller';

const PLAN_EXAMPLE = {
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
  estimatedOutputs: ['slide-00.png', 'output.mp4'],
};

export function registerWorkflowRoutes(app: FastifyInstance, controller: WorkflowController): void {
  app.post('/v1/workflows', {
    schema: {
      description: 'Execute a complete plan as a workflow. The workflow engine reads the DAG, topologically sorts nodes, and executes each task respecting dependencies. Returns immediately with a job ID; poll GET /v1/jobs/:id for status.',
      tags: ['Workflows'],
      summary: 'Execute a workflow from a plan',
      operationId: 'createWorkflow',
      body: {
        type: 'object',
        required: ['plan'],
        properties: {
          plan: {
            type: 'object',
            description: 'The execution plan (DAG)',
            example: PLAN_EXAMPLE,
          },
          parameters: {
            type: 'object',
            description: 'Shared parameters passed to all tasks',
            example: { goal: 'AI in healthcare', platform: 'linkedin', slideCount: 3, brand: { name: 'Nuuk', primaryColor: '#000000', secondaryColor: '#ffffff' } },
          },
        },
      },
      response: {
        201: {
          description: 'Workflow created. Job is processing asynchronously.',
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Job ID for status polling' },
            status: { type: 'string', enum: ['pending', 'running', 'completed', 'failed'] },
            plan: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  type: { type: 'string' },
                  dependsOn: { type: 'array', items: { type: 'string' } },
                },
              },
            },
          },
          example: {
            id: '550e8400-e29b-41d4-a716-446655440000',
            status: 'pending',
            plan: [
              { id: 'research', type: 'research.web', dependsOn: [] },
              { id: 'copy', type: 'copy.generate', dependsOn: ['research'] },
            ],
          },
        },
        400: { description: 'Validation error', type: 'object', additionalProperties: true },
      },
    },
  }, async (request, reply) => {
    await controller.create(request.body, reply);
  });
}
