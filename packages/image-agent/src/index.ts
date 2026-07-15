import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Agent, ExecutionContext, ImageProvider, SlideContent } from '@creative-engine/shared';
import sharp from 'sharp';

export class ImageAgent implements Agent {
  public readonly name = 'image-agent';
  private readonly imageProvider: ImageProvider;

  constructor(imageProvider: ImageProvider) {
    this.imageProvider = imageProvider;
  }

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('images:start');

    const slides = this.getSlidesWithPrompts(context);
    const assetPaths: string[] = [];
    const assetsDir = join(context.workspacePath, 'assets');
    await mkdir(assetsDir, { recursive: true });

    for (const slide of slides) {
      if (!slide.imagePrompt) continue;

      const buffers = await this.imageProvider.generate({
        prompt: slide.imagePrompt,
        size: this.getImageSize(context.request.platform),
        quality: 'hd',
        style: 'vivid',
        n: 1,
      });

      if (buffers.length > 0) {
        const optimized = await this.optimizeImage(buffers[0], context.request.platform);
        const ext = 'png';
        const filename = `slide-${String(slide.index).padStart(2, '0')}.${ext}`;
        const filePath = join(assetsDir, filename);
        await writeFile(filePath, optimized);
        assetPaths.push(filePath);
        slide.imagePath = filePath;
      }
    }

    context.images = {
      slides: slides,
      assetPaths,
    };

    context.recordTimestamp('images:end');
    return context;
  }

  private getSlidesWithPrompts(context: ExecutionContext): SlideContent[] {
    const planSlides = context.plan?.slides ?? [];
    const copySlides = context.copy?.slides ?? [];

    if (copySlides.length > 0) return copySlides;
    return planSlides;
  }

  private getImageSize(platform: string): string {
    switch (platform) {
      case 'linkedin': return '1792x1024';
      case 'instagram': return '1024x1024';
      case 'twitter': return '1792x1024';
      default: return '1024x1024';
    }
  }

  private async optimizeImage(buffer: Buffer, platform: string): Promise<Buffer> {
    const dimensions: Record<string, { width: number; height: number }> = {
      linkedin: { width: 1200, height: 627 },
      instagram: { width: 1080, height: 1080 },
      twitter: { width: 1200, height: 675 },
    };

    const size = dimensions[platform] ?? { width: 1080, height: 1080 };
    return sharp(buffer)
      .resize(size.width, size.height, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer();
  }
}
