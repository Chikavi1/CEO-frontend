import { randomUUID } from 'node:crypto';
import type { Plan, PlanNode, Task, TaskInput, TaskResult, Logger } from '@creative-engine/shared';

export type WorkflowStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface WorkflowExecution {
  readonly id: string;
  readonly plan: Plan;
  status: WorkflowStatus;
  progress: number;
  currentTask: string | null;
  readonly results: Map<string, TaskResult>;
  readonly error?: string;
  startedAt?: string;
  completedAt?: string;
}

export type WorkflowObserver = (execution: WorkflowExecution) => void | Promise<void>;

export class WorkflowEngine {
  private readonly taskRegistry: Map<string, Task> = new Map();
  private readonly logger: Logger;
  private readonly observers: WorkflowObserver[] = [];

  constructor(logger: Logger) {
    this.logger = logger;
  }

  registerTask(task: Task): void {
    this.taskRegistry.set(task.id, task);
  }

  registerTasks(tasks: Task[]): void {
    for (const task of tasks) {
      this.registerTask(task);
    }
  }

  onStateChange(observer: WorkflowObserver): void {
    this.observers.push(observer);
  }

  async execute(
    plan: Plan,
    workspacePath: string,
    parameters: Record<string, unknown>,
    executionId?: string,
  ): Promise<WorkflowExecution> {
    const execution: WorkflowExecution = {
      id: executionId ?? randomUUID(),
      plan,
      status: 'running',
      progress: 0,
      currentTask: null,
      results: new Map(),
      startedAt: new Date().toISOString(),
    };

    await this.notify(execution);

    const sorted = this.topologicalSort(plan.nodes);
    const total = sorted.length;

    try {
      for (let i = 0; i < sorted.length; i++) {
        const node = sorted[i];
        execution.currentTask = node.id;
        execution.progress = Math.round((i / total) * 100);

        await this.notify(execution);

        const task = this.taskRegistry.get(node.type);
        if (!task) {
          throw new Error(`No task registered for type "${node.type}"`);
        }

        const input = this.buildInput(node, execution, workspacePath, parameters);

        this.logger.info('Executing task', {
          workflowId: execution.id,
          taskId: node.id,
          taskType: node.type,
        });

        const result = await task.execute(input);
        execution.results.set(node.id, result);

        if (result.status === 'failed') {
          execution.status = 'failed';
          (execution as { error?: string }).error = result.error ?? `Task ${node.id} failed`;
          execution.currentTask = null;
          await this.notify(execution);
          return execution;
        }

        execution.progress = Math.round(((i + 1) / total) * 100);
      }

      execution.status = 'completed';
      execution.currentTask = null;
      execution.completedAt = new Date().toISOString();
      await this.notify(execution);
    } catch (error) {
      execution.status = 'failed';
      (execution as { error?: string }).error =
        error instanceof Error ? error.message : 'Unknown workflow error';
      await this.notify(execution);
    }

    return execution;
  }

  private topologicalSort(nodes: PlanNode[]): PlanNode[] {
    const visited = new Set<string>();
    const sorted: PlanNode[] = [];
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    function visit(id: string, stack: Set<string>): void {
      if (stack.has(id)) throw new Error(`Circular dependency detected: ${id}`);
      if (visited.has(id)) return;

      const node = nodeMap.get(id);
      if (!node) return;

      stack.add(id);
      for (const dep of node.dependsOn) {
        visit(dep, stack);
      }
      stack.delete(id);
      visited.add(id);
      sorted.push(node);
    }

    for (const node of nodes) {
      if (!visited.has(node.id)) {
        visit(node.id, new Set());
      }
    }

    return sorted;
  }

  private buildInput(
    node: PlanNode,
    execution: WorkflowExecution,
    workspacePath: string,
    parameters: Record<string, unknown>,
  ): TaskInput {
    const assets: Array<{ id: string; jobId: string; taskId: string; type: 'image' | 'video' | 'document' | 'thumbnail' | 'audio' | 'metadata'; path: string; mimeType: string; fileName: string; metadata: Record<string, unknown>; createdAt: string }> = [];

    const taskParams: Record<string, unknown> = {
      ...parameters,
      ...node.config,
      hyperframesPath: `${workspacePath}/hyperframes`,
      renderedVideo: `${workspacePath}/hyperframes/output.mp4`,
      slides: execution.results.get('copy')?.output?.slides ?? execution.results.get('images')?.output?.slides ?? [],
      assetPaths: [],
    };

    for (const depId of node.dependsOn) {
      const depResult = execution.results.get(depId);
      if (depResult) {
        if (depResult.assets.length > 0) {
          taskParams.assetPaths = [...(taskParams.assetPaths as string[]), ...depResult.assets];
        }
        Object.assign(taskParams, depResult.output);
      }
    }

    return {
      jobId: execution.id,
      workspacePath,
      parameters: taskParams,
      assets,
    };
  }

  private async notify(execution: WorkflowExecution): Promise<void> {
    for (const observer of this.observers) {
      try {
        await observer(execution);
      } catch (error) {
        this.logger.error('Workflow observer error', {
          error: error instanceof Error ? error.message : 'Unknown',
        });
      }
    }
  }
}
