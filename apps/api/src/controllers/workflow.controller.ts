import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { FastifyReply } from 'fastify';
import { ValidationError } from '@creative-engine/shared';
import type { Plan } from '@creative-engine/shared';
import { WorkflowEngine } from '../workflow/workflow-engine';
import { JobStore } from '../repository/job.store';

export class WorkflowController {
  private readonly engine: WorkflowEngine;
  private readonly jobStore: JobStore;
  private readonly workspaceBase: string;

  constructor(engine: WorkflowEngine, jobStore: JobStore, workspaceBase: string) {
    this.engine = engine;
    this.jobStore = jobStore;
    this.workspaceBase = workspaceBase;
  }

  async create(body: unknown, reply: FastifyReply): Promise<void> {
    const input = body as { plan?: Plan; parameters?: Record<string, unknown> };

    if (!input.plan || !input.plan.nodes || input.plan.nodes.length === 0) {
      throw new ValidationError({ plan: ['A plan with at least one node is required'] });
    }

    this.validatePlan(input.plan);

    const job = await this.jobStore.create(input.plan);
    const workspacePath = join(this.workspaceBase, 'jobs', job.id);
    await mkdir(workspacePath, { recursive: true });

    this.engine.execute(input.plan, workspacePath, input.parameters ?? {}, job.id)
      .then(async (execution) => {
        if (execution.status === 'completed') {
          await this.jobStore.complete(job.id, execution.results);
        } else if (execution.status === 'failed') {
          await this.jobStore.fail(job.id, execution.error ?? 'Unknown error');
        }
      })
      .catch(async (error) => {
        await this.jobStore.fail(job.id, error instanceof Error ? error.message : 'Unknown error');
      });

    await reply.code(201).send({
      id: job.id,
      status: 'pending',
      plan: input.plan.nodes.map((n) => ({ id: n.id, type: n.type, dependsOn: n.dependsOn })),
    });
  }

  private validatePlan(plan: Plan): void {
    const ids = new Set(plan.nodes.map((n) => n.id));
    for (const node of plan.nodes) {
      for (const dep of node.dependsOn) {
        if (!ids.has(dep)) {
          throw new ValidationError({
            plan: [`Node "${node.id}" depends on unknown node "${dep}"`],
          });
        }
      }
    }
  }
}
