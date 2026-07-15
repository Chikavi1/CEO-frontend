import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Task, TaskInput, TaskResult, ImageProvider } from '@creative-engine/shared';
import sharp from 'sharp';

export class ImageTask implements Task {
  public readonly id = 'image.generate';
  private readonly imageProvider: ImageProvider;

  constructor(imageProvider: ImageProvider) {
    this.imageProvider = imageProvider;
  }

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const slides = input.parameters.slides as Array<Record<string, unknown>> ?? [];
    const platform = input.parameters.platform as string ?? 'linkedin';
    const assetsDir = join(input.workspacePath, 'assets');
    await mkdir(assetsDir, { recursive: true });

    const assetPaths: string[] = [];
    const results: Array<Record<string, unknown>> = [];

    for (const slide of slides) {
      const prompt = slide.imagePrompt as string;
      if (!prompt) continue;

      const buffers = await this.imageProvider.generate({
        prompt,
        size: this.getSize(platform),
        quality: 'hd',
        n: 1,
      });

      if (buffers.length > 0) {
        const optimized = await sharp(buffers[0])
          .resize(this.getDimensions(platform).width, this.getDimensions(platform).height, {
            fit: 'cover',
            position: 'centre',
          })
          .png()
          .toBuffer();

        const filename = `slide-${String(slide.index as number ?? 0).padStart(2, '0')}.png`;
        const filePath = join(assetsDir, filename);
        await writeFile(filePath, optimized);
        assetPaths.push(filePath);
        results.push({ ...slide, imagePath: filePath });
      }
    }

    return {
      taskId: this.id,
      status: 'completed',
      output: { slides: results, assetPaths },
      assets: assetPaths,
      metrics: { durationMs: Date.now() - startTime },
    };
  }

  private getSize(platform: string): string {
    if (platform === 'instagram') return '1024x1024';
    return '1792x1024';
  }

  private getDimensions(platform: string): { width: number; height: number } {
    switch (platform) {
      case 'linkedin': return { width: 1200, height: 627 };
      case 'instagram': return { width: 1080, height: 1080 };
      case 'twitter': return { width: 1200, height: 675 };
      default: return { width: 1080, height: 1080 };
    }
  }
}
