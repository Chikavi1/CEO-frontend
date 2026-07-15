import type { Asset } from './asset';

export interface TaskInput {
  readonly jobId: string;
  readonly workspacePath: string;
  readonly parameters: Record<string, unknown>;
  readonly assets: Asset[];
}

export interface TaskResult {
  readonly taskId: string;
  readonly status: 'completed' | 'failed';
  readonly output: Record<string, unknown>;
  readonly assets: string[];
  readonly error?: string;
  readonly metrics?: {
    readonly durationMs: number;
    readonly tokensUsed?: number;
  };
}
