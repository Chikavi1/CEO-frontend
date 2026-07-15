import type { FastifyReply } from 'fastify';
import { Planner } from '@creative-engine/planner';
import { ValidationError } from '@creative-engine/shared';

export class PlanController {
  private readonly planner: Planner;

  constructor(planner: Planner) {
    this.planner = planner;
  }

  async create(body: unknown, reply: FastifyReply): Promise<void> {
    const input = body as { goal?: string };
    if (!input.goal || typeof input.goal !== 'string' || input.goal.trim().length === 0) {
      throw new ValidationError({ goal: ['Goal is required and must be a non-empty string'] });
    }

    const plan = await this.planner.plan(input.goal.trim());

    await reply.code(201).send(plan);
  }
}
