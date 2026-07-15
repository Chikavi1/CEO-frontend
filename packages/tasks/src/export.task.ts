import { mkdir, copyFile as fsCopyFile, readdir } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { existsSync } from 'node:fs';
import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class ExportTask implements Task {
  public readonly id = 'export.collect';

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const outputDir = join(input.workspacePath, 'output');
    await mkdir(outputDir, { recursive: true });

    const files: string[] = [];

    const assetsDir = join(input.workspacePath, 'assets');
    if (existsSync(assetsDir)) {
      const dest = join(outputDir, 'assets');
      await mkdir(dest, { recursive: true });
      const entries = await readdir(assetsDir, { withFileTypes: true }).catch(() => []);
      for (const e of entries) {
        if (!e.isFile()) continue;
        const src = join(assetsDir, e.name);
        const dst = join(dest, e.name);
        await fsCopyFile(src, dst);
        files.push(dst);
      }
    }

    const hfDir = join(input.workspacePath, 'hyperframes');
    if (existsSync(hfDir)) {
      const dest = join(outputDir, 'hyperframes');
      await mkdir(dest, { recursive: true });
      const entries = await readdir(hfDir, { withFileTypes: true }).catch(() => []);
      for (const e of entries) {
        if (!e.isFile()) continue;
        const src = join(hfDir, e.name);
        const dst = join(dest, e.name);
        await fsCopyFile(src, dst);
        files.push(dst);
      }
    }

    const videoPath = input.parameters.renderedVideo as string | undefined;
    if (videoPath && existsSync(videoPath)) {
      const dest = join(outputDir, 'video');
      await mkdir(dest, { recursive: true });
      const dst = join(dest, basename(videoPath));
      await fsCopyFile(videoPath, dst);
      files.push(dst);
    }

    return {
      taskId: this.id,
      status: 'completed',
      output: { outputDir, files },
      assets: files,
      metrics: { durationMs: Date.now() - startTime },
    };
  }
}
