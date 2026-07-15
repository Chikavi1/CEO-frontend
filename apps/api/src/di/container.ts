import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pino from 'pino';
import type { Logger } from '@creative-engine/shared';
import type { Task } from '@creative-engine/shared';
import { Planner } from '@creative-engine/planner';
import {
  CopyTask, ImageTask, LayoutTask, QALayoutTask, ExportTask,
  ResearchTask, VideoGenerateTask, AudioTTSTask,
  ImageEditTask, ImageUpscaleTask,
} from '@creative-engine/tasks';
import { OpenAILlmProvider } from '../providers/openai-llm';
import { OpenAIImageProvider } from '../providers/openai-image';
import { JobStore } from '../repository/job.store';
import { WorkflowEngine } from '../workflow/workflow-engine';
import { PlanController } from '../controllers/plan.controller';
import { TaskController } from '../controllers/task.controller';
import { WorkflowController } from '../controllers/workflow.controller';
import { JobController } from '../controllers/job.controller';
import { AssetController } from '../controllers/asset.controller';
import { PublicationController } from '../controllers/publication.controller';

const __filename = fileURLToPath(import.meta.url);

function findProjectRoot(): string {
  let dir = path.dirname(__filename);
  for (let i = 0; i < 10; i++) {
    if (dir === '/' || dir === '.') break;
    if (path.basename(dir) === 'creative-engine' || path.basename(dir) === 'apps') {
      if (path.basename(dir) === 'apps') return path.dirname(dir);
      return dir;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(path.dirname(__filename), '..', '..', '..', '..');
}

export interface Container {
  logger: Logger;
  planController: PlanController;
  taskController: TaskController;
  workflowController: WorkflowController;
  jobController: JobController;
  assetController: AssetController;
  publicationController: PublicationController;
}

export function createContainer(): Container {
  const logger = pino({
    name: 'creative-engine',
    level: process.env.LOG_LEVEL ?? 'info',
    transport:
      process.env.NODE_ENV !== 'production'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
  }) as unknown as Logger;

  const apiKey = process.env.OPENAI_API_KEY ?? '';
  if (!apiKey) {
    logger.warn('OPENAI_API_KEY is not set. LLM and Image providers will fail at runtime.');
  }

  const projectRoot = findProjectRoot();
  const workspacePath =
    process.env.WORKSPACE_PATH ?? path.resolve(projectRoot, 'workspace');

  // Providers
  const llmProvider = new OpenAILlmProvider(apiKey);
  const imageProvider = new OpenAIImageProvider(apiKey);

  // Planner
  const planner = new Planner(llmProvider);

  // Task Registry
  const taskRegistry = new Map<string, Task>();
  const tasks = [
    new ResearchTask(llmProvider),
    new CopyTask(llmProvider),
    new ImageTask(imageProvider),
    new LayoutTask(),
    new QALayoutTask(),
    new ExportTask(),
    new VideoGenerateTask(),
    new AudioTTSTask(),
    new ImageEditTask(),
    new ImageUpscaleTask(),
  ];
  for (const task of tasks) {
    taskRegistry.set(task.id, task);
  }

  // Workflow Engine
  const workflowEngine = new WorkflowEngine(logger);
  workflowEngine.registerTasks(tasks);

  // Job Store
  const jobStore = new JobStore(workspacePath);

  // Connect workflow engine to job store via observer
  workflowEngine.onStateChange(async (execution) => {
    await jobStore.updateStatus(
      execution.id,
      execution.status === 'running' ? 'running'
        : execution.status === 'completed' ? 'completed'
        : execution.status === 'failed' ? 'failed' : 'pending',
      execution.progress,
      execution.currentTask,
      execution.error,
    );
  });

  // Controllers
  const planController = new PlanController(planner);
  const taskController = new TaskController(taskRegistry, workspacePath);
  const workflowController = new WorkflowController(workflowEngine, jobStore, workspacePath);
  const jobController = new JobController(jobStore);
  const assetController = new AssetController(jobStore, workspacePath);
  const publicationController = new PublicationController();

  return {
    logger,
    planController,
    taskController,
    workflowController,
    jobController,
    assetController,
    publicationController,
  };
}
