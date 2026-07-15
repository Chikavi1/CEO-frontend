import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { FastifyError } from 'fastify';
import type { Container } from './di/container';
import { registerPlanRoutes } from './routes/plan.routes';
import { registerTaskRoutes } from './routes/task.routes';
import { registerWorkflowRoutes } from './routes/workflow.routes';
import { registerJobRoutes } from './routes/job.routes';
import { registerAssetRoutes } from './routes/asset.routes';
import { registerPublicationRoutes } from './routes/publication.routes';
import { registerHealthRoutes } from './routes/health.routes';

interface ValidationDetails {
  details: Record<string, string[]>;
}

function hasValidationDetails(error: FastifyError | Error): error is FastifyError & ValidationDetails {
  return 'details' in error && typeof (error as unknown as Record<string, unknown>).details === 'object';
}

interface FastifyValidation {
  validation: Array<{
    keyword: string;
    message: string;
    params: Record<string, unknown>;
    instancePath: string;
    schemaPath: string;
  }>;
  validationContext: string;
}

function hasFastifyValidation(error: FastifyError | Error): error is FastifyError & FastifyValidation {
  return 'validation' in error && Array.isArray((error as unknown as Record<string, unknown>).validation);
}

export async function buildServer(container: Container) {
  const isDev = process.env.NODE_ENV !== 'production';

  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      transport: isDev ? { target: 'pino-pretty', options: { colorize: true } } : undefined,
    },
    ajv: {
      customOptions: {
        strict: false,
      },
    },
  });

  await app.register(cors, { origin: true });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Creative Engine API',
        description: 'Multi-agent orchestration engine for generating social media content',
        version: '1.0.0',
        contact: { name: 'Creative Engine Team' },
      },
      servers: [{ url: 'http://localhost:3003', description: 'Development server' }],
      tags: [
        { name: 'Plans', description: 'Generate execution plans (DAGs)' },
        { name: 'Tasks', description: 'Execute individual tasks' },
        { name: 'Workflows', description: 'Execute DAG-based workflows' },
        { name: 'Jobs', description: 'Monitor job execution status' },
        { name: 'Assets', description: 'Retrieve generated assets' },
        { name: 'Publications', description: 'Publish content to social platforms' },
        { name: 'Health', description: 'Health check endpoints' },
      ],
      components: {
        schemas: {
          Brand: {
            type: 'object',
            required: ['name', 'primaryColor', 'secondaryColor'],
            properties: {
              name: { type: 'string', example: 'Nuuk' },
              primaryColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$', example: '#000000' },
              secondaryColor: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$', example: '#ffffff' },
            },
          },
          PlanNode: {
            type: 'object',
            required: ['id', 'type', 'dependsOn'],
            properties: {
              id: { type: 'string', example: 'copy' },
              type: { type: 'string', example: 'copy.generate' },
              dependsOn: { type: 'array', items: { type: 'string' }, example: ['research'] },
              config: { type: 'object' },
            },
          },
          Plan: {
            type: 'object',
            required: ['objective', 'platform', 'deliverables', 'nodes', 'estimatedOutputs'],
            properties: {
              objective: { type: 'string', example: 'Create a LinkedIn carousel announcing Nuuk AI' },
              platform: { type: 'string', enum: ['linkedin', 'instagram', 'twitter'] },
              deliverables: { type: 'array', items: { type: 'string' } },
              nodes: { type: 'array', items: { $ref: '#/components/schemas/PlanNode' } },
              estimatedOutputs: { type: 'array', items: { type: 'string' } },
            },
          },
          JobStatus: { type: 'string', enum: ['pending', 'running', 'completed', 'failed'] },
          ProblemDetails: {
            type: 'object',
            properties: {
              type: { type: 'string', format: 'uri' },
              title: { type: 'string' },
              status: { type: 'integer' },
              detail: { type: 'string' },
              instance: { type: 'string' },
              errors: { type: 'object', additionalProperties: { type: 'array', items: { type: 'string' } } },
            },
            example: {
              type: 'https://creative-engine.dev/errors/validation-error',
              title: 'Validation Error',
              status: 400,
              detail: 'Request validation failed',
              instance: '/v1/workflows',
              errors: { goal: ['Goal is required'] },
            },
          },
        },
      },
    },
  });

  if (isDev) {
    await app.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: { docExpansion: 'list', defaultModelsExpandDepth: 3 },
    });
  }

  app.setErrorHandler((error: FastifyError | Error, _request, reply) => {
    if (hasValidationDetails(error)) {
      return reply.code(400).send({
        type: 'https://creative-engine.dev/errors/validation-error',
        title: 'Validation Error',
        status: 400,
        detail: error.message,
        instance: _request.url,
        errors: error.details,
      });
    }
    if (hasFastifyValidation(error)) {
      const details: Record<string, string[]> = {};
      for (const v of error.validation) {
        const params = v.params as { missingProperty?: string };
        const key = params.missingProperty ?? v.keyword;
        const list = details[key] ?? [];
        list.push(v.message);
        details[key] = list;
      }
      return reply.code(400).send({
        type: 'https://creative-engine.dev/errors/validation-error',
        title: 'Validation Error',
        status: 400,
        detail: 'Request validation failed',
        instance: _request.url,
        errors: details,
      });
    }
    const statusCode = 'statusCode' in error
      ? ((error as unknown as Record<string, number>).statusCode ?? 500) : 500;
    container.logger.error(error.message, { statusCode, stack: error.stack });
    const safeMessage = statusCode >= 500 ? 'An unexpected error occurred' : error.message;
    return reply.code(statusCode).send({
      type: `https://creative-engine.dev/errors/${statusCode >= 500 ? 'internal-error' : 'request-error'}`,
      title: statusCode >= 500 ? 'Internal Server Error' : error.message,
      status: statusCode,
      detail: safeMessage,
      instance: _request.url,
    });
  });

  registerPlanRoutes(app, container.planController);
  registerTaskRoutes(app, container.taskController);
  registerWorkflowRoutes(app, container.workflowController);
  registerJobRoutes(app, container.jobController);
  registerAssetRoutes(app, container.assetController);
  registerPublicationRoutes(app, container.publicationController);
  registerHealthRoutes(app);

  return app;
}
