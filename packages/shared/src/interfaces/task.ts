import type { TaskInput, TaskResult } from '../types/task';

export interface Task {
  readonly id: string;
  execute(input: TaskInput): Promise<TaskResult>;
}
