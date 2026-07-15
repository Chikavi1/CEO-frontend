import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { Plan, TaskResult, JobStatus, Asset } from '@creative-engine/shared';

interface JobData {
  id: string;
  workflowId: string;
  status: JobStatus;
  progress: number;
  currentTask: string | null;
  plan: Plan;
  error?: string;
  results: Record<string, TaskResult>;
  assets: Asset[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export class JobStore {
  private readonly basePath: string;

  constructor(basePath: string) {
    this.basePath = basePath;
  }

  async create(plan: Plan): Promise<JobData> {
    const now = new Date().toISOString();
    const job: JobData = {
      id: randomUUID(),
      workflowId: randomUUID(),
      status: 'pending',
      progress: 0,
      currentTask: null,
      plan,
      results: {},
      assets: [],
      createdAt: now,
      updatedAt: now,
    };
    await this.save(job);
    return job;
  }

  async findById(id: string): Promise<JobData | null> {
    const p = this.path(id);
    if (!existsSync(p)) return null;
    try {
      return JSON.parse(await readFile(p, 'utf-8')) as JobData;
    } catch {
      return null;
    }
  }

  async updateStatus(id: string, status: JobStatus, progress: number, currentTask: string | null, error?: string): Promise<void> {
    const job = await this.findById(id);
    if (!job) return;
    job.status = status;
    job.progress = progress;
    job.currentTask = currentTask;
    job.updatedAt = new Date().toISOString();
    if (error) job.error = error;
    if (status === 'completed') job.completedAt = new Date().toISOString();
    await this.save(job);
  }

  async complete(id: string, results: Map<string, TaskResult>): Promise<void> {
    const job = await this.findById(id);
    if (!job) return;
    job.status = 'completed';
    job.progress = 100;
    job.currentTask = null;
    job.completedAt = new Date().toISOString();
    job.updatedAt = new Date().toISOString();
    for (const [key, val] of results) {
      job.results[key] = val;
    }
    await this.save(job);
  }

  async fail(id: string, error: string): Promise<void> {
    const job = await this.findById(id);
    if (!job) return;
    job.status = 'failed';
    job.error = error;
    job.updatedAt = new Date().toISOString();
    await this.save(job);
  }

  async addAssets(id: string, assets: Asset[]): Promise<void> {
    const job = await this.findById(id);
    if (!job) return;
    job.assets.push(...assets);
    job.updatedAt = new Date().toISOString();
    await this.save(job);
  }

  async getAssets(id: string): Promise<Asset[]> {
    const job = await this.findById(id);
    return job?.assets ?? [];
  }

  private async save(job: JobData): Promise<void> {
    const dir = join(this.basePath, 'jobs', job.id);
    await mkdir(dir, { recursive: true });
    await writeFile(this.path(job.id), JSON.stringify(job, null, 2));
  }

  private path(id: string): string {
    return join(this.basePath, 'jobs', id, 'job.json');
  }
}
