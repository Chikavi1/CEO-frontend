import type { FastifyReply } from 'fastify';
import type { JobStore } from '../repository/job.store';

export class JobController {
  private readonly jobStore: JobStore;

  constructor(jobStore: JobStore) {
    this.jobStore = jobStore;
  }

  async findById(id: string, reply: FastifyReply): Promise<void> {
    const job = await this.jobStore.findById(id);
    if (!job) {
      await reply.code(404).send({ statusCode: 404, error: 'Not Found', message: `Job ${id} not found` });
      return;
    }
    await reply.code(200).send({
      id: job.id,
      status: job.status,
      progress: job.progress,
      currentTask: job.currentTask,
      error: job.error,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      completedAt: job.completedAt,
    });
  }
}
