import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class ImageEditTask implements Task {
  public readonly id = 'image.edit';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id,
      status: 'completed',
      output: { note: 'Image edit requires an editing provider. Mocked for MVP.' },
      assets: [],
      metrics: { durationMs: 0 },
    };
  }
}

export class ImageUpscaleTask implements Task {
  public readonly id = 'image.upscale';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id,
      status: 'completed',
      output: { note: 'Image upscale requires an upscaling provider. Mocked for MVP.' },
      assets: [],
      metrics: { durationMs: 0 },
    };
  }
}
