import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class VideoGenerateTask implements Task {
  public readonly id = 'video.generate';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id, status: 'completed',
      output: { note: 'Video generation requires a video provider. Mocked for MVP.', videoPath: null },
      assets: [], metrics: { durationMs: 0 },
    };
  }
}

export class VideoTrimTask implements Task {
  public readonly id = 'video.trim';
  async execute(input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id, status: 'completed',
      output: { note: 'Video trim mocked for MVP.', inputPath: input.parameters.inputPath },
      assets: [], metrics: { durationMs: 0 },
    };
  }
}

export class VideoCropTask implements Task {
  public readonly id = 'video.crop';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id, status: 'completed',
      output: { note: 'Video crop mocked for MVP.' },
      assets: [], metrics: { durationMs: 0 },
    };
  }
}

export class VideoSubtitlesTask implements Task {
  public readonly id = 'video.subtitles';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id, status: 'completed',
      output: { note: 'Video subtitles mocked for MVP.' },
      assets: [], metrics: { durationMs: 0 },
    };
  }
}

export class VideoVoiceTask implements Task {
  public readonly id = 'video.voice';
  async execute(_input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id, status: 'completed',
      output: { note: 'Video voiceover mocked for MVP.' },
      assets: [], metrics: { durationMs: 0 },
    };
  }
}
