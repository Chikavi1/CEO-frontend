import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuid } from 'uuid';
import type { FastifyReply } from 'fastify';
import type { Task } from '@creative-engine/shared';
import { ValidationError, ProviderError } from '@creative-engine/shared';

function getDefaultWorkspace(): string {
  try {
    return join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', 'workspace');
  } catch {
    return join(process.cwd(), 'workspace');
  }
}

export class TaskController {
  private readonly taskRegistry: Map<string, Task>;
  private readonly workspaceBase: string;

  constructor(taskRegistry: Map<string, Task>, workspaceBase?: string) {
    this.taskRegistry = taskRegistry;
    this.workspaceBase = workspaceBase ?? process.env.WORKSPACE_PATH ?? getDefaultWorkspace();
  }

  async execute(body: unknown, reply: FastifyReply): Promise<void> {
    const input = body as { type?: string; parameters?: Record<string, unknown> };

    if (!input.type || typeof input.type !== 'string') {
      throw new ValidationError({ type: ['Task type is required'] });
    }

    const task = this.taskRegistry.get(input.type);
    if (!task) {
      throw new ValidationError({ type: [`Unknown task type: "${input.type}"`] });
    }

    const jobId = uuid();
    const workspacePath = join(this.workspaceBase, 'jobs', jobId);
    await mkdir(workspacePath, { recursive: true });

    const result = await task.execute({
      jobId,
      workspacePath,
      parameters: input.parameters ?? {},
      assets: [],
    });

    if (result.status === 'failed') {
      throw new ProviderError(task.id, result.error ?? 'Task execution failed');
    }

    await reply.code(201).send({
      jobId,
      taskId: task.id,
      status: result.status,
      output: result.output,
      assets: result.assets,
      metrics: result.metrics,
    });
  }
}
