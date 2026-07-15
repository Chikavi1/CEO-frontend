import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class AudioTTSTask implements Task {
  public readonly id = 'audio.tts';
  async execute(input: TaskInput): Promise<TaskResult> {
    return {
      taskId: this.id,
      status: 'completed',
      output: { note: 'TTS requires a voice provider. Mocked for MVP.', text: input.parameters.text },
      assets: [],
      metrics: { durationMs: 0 },
    };
  }
}
