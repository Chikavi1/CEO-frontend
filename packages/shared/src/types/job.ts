import type { Plan } from './plan';

export type JobStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Job {
  readonly id: string;
  readonly workflowId: string;
  readonly status: JobStatus;
  readonly progress: number;
  readonly currentTask: string | null;
  readonly plan: Plan;
  readonly error?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly completedAt?: string;
}

export interface JobSummary {
  readonly id: string;
  readonly status: JobStatus;
  readonly progress: number;
  readonly currentTask: string | null;
  readonly createdAt: string;
}
