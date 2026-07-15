import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class QALayoutTask implements Task {
  public readonly id = 'qa.layout';

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const checks: Array<{ name: string; passed: boolean; message?: string }> = [];

    const slides = input.parameters.slides as Array<Record<string, unknown>> ?? [];
    const hfPath = input.parameters.hyperframesPath as string;
    const videoPath = input.parameters.renderedVideo as string | undefined;
    const assetPaths = input.parameters.assetPaths as string[] ?? [];
    const platform = input.parameters.platform as string ?? 'linkedin';

    const platformMax: Record<string, number> = { linkedin: 200, instagram: 150, twitter: 100 };
    const maxTitle = platformMax[platform] ?? 200;

    const overflowing = slides.filter((s) => (s.title as string ?? '').length > maxTitle);
    checks.push({
      name: 'title-overflow',
      passed: overflowing.length === 0,
      message: overflowing.length > 0 ? `${overflowing.length} titles exceed ${maxTitle} chars` : undefined,
    });

    const missingImages = assetPaths.filter((p) => !existsSync(p));
    checks.push({
      name: 'image-existence',
      passed: missingImages.length === 0,
      message: missingImages.length > 0 ? `${missingImages.length} images missing` : undefined,
    });

    const hfHtmlExists = hfPath ? existsSync(join(hfPath, 'index.html')) : false;
    const hfCssExists = hfPath ? existsSync(join(hfPath, 'styles.css')) : false;
    checks.push({
      name: 'hyperframes-files',
      passed: hfHtmlExists && hfCssExists,
      message: !hfPath ? 'No hyperframes directory' : 'Missing index.html or styles.css',
    });

    checks.push({
      name: 'render-output',
      passed: !!videoPath && existsSync(videoPath),
      message: !videoPath ? 'No video rendered' : 'Video file not found',
    });

    checks.push({
      name: 'slide-count',
      passed: slides.length > 0,
      message: slides.length === 0 ? 'No slides generated' : undefined,
    });

    const allPassed = checks.every((c) => c.passed);
    const failed = checks.filter((c) => !c.passed);

    return {
      taskId: this.id,
      status: allPassed ? 'completed' : 'failed',
      output: { checks, passed: allPassed, failed: failed.map((c) => c.name) },
      assets: [],
      error: allPassed ? undefined : `QA failed: ${failed.map((c) => c.name).join(', ')}`,
      metrics: { durationMs: Date.now() - startTime },
    };
  }
}
