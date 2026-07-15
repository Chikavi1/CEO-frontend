import { mkdir, copyFile as fsCopyFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { existsSync } from 'node:fs';
import type {
  Agent,
  ExecutionContext,
  SlideAsset,
} from '@creative-engine/shared';

export class ExporterAgent implements Agent {
  public readonly name = 'exporter';

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('export:start');

    const outputDir = join(context.workspacePath, 'output');
    await mkdir(outputDir, { recursive: true });

    const files: string[] = [];
    const slideAssets: SlideAsset[] = [];

    await this.copyFile(join(context.workspacePath, 'assets'), outputDir, 'assets', files);
    await this.copyFile(context.layout?.hyperframesPath ?? '', outputDir, 'hyperframes', files);
    await this.copyVideo(context, outputDir, files);

    const slides = context.images?.slides ?? context.copy?.slides ?? context.plan?.slides ?? [];
    for (const slide of slides) {
      if (slide.imagePath && existsSync(slide.imagePath)) {
        const destPath = join(outputDir, 'assets', basename(slide.imagePath));
        slideAssets.push({
          index: slide.index,
          imagePath: destPath,
          title: slide.title,
          subtitle: slide.subtitle,
          body: slide.body,
          cta: slide.cta,
        });
      }
    }

    context.export = {
      outputDir,
      files,
      slideAssets,
    };

    context.status = 'completed';
    context.recordTimestamp('export:end');

    return context;
  }

  private async copyFile(
    srcDir: string,
    baseDest: string,
    subDir: string,
    files: string[],
  ): Promise<void> {
    if (!srcDir || !existsSync(srcDir)) return;

    const destDir = join(baseDest, subDir);
    await mkdir(destDir, { recursive: true });

    const entries = await import('node:fs/promises').then((fs) =>
      fs.readdir(srcDir, { withFileTypes: true }),
    );

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const srcPath = join(srcDir, entry.name);
      const destPath = join(destDir, entry.name);
      await fsCopyFile(srcPath, destPath);
      files.push(destPath);
    }
  }

  private async copyVideo(
    context: ExecutionContext,
    outputDir: string,
    files: string[],
  ): Promise<void> {
    const videoPath = context.layout?.renderedVideo;
    if (!videoPath || !existsSync(videoPath)) return;

    const destPath = join(outputDir, 'video', basename(videoPath));
    await mkdir(join(outputDir, 'video'), { recursive: true });
    await fsCopyFile(videoPath, destPath);
    files.push(destPath);
  }
}
