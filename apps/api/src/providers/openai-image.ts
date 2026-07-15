import OpenAI from 'openai';
import type { ImageProvider, ImageGenerationOptions } from '@creative-engine/shared';
import { ProviderError } from '@creative-engine/shared';

export class OpenAIImageProvider implements ImageProvider {
  public readonly name = 'openai-dalle';
  private readonly client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generate(options: ImageGenerationOptions): Promise<Buffer[]> {
    try {
      const response = await this.client.images.generate({
        model: 'dall-e-3',
        prompt: options.prompt,
        n: options.n ?? 1,
        size: this.parseSize(options.size ?? '1024x1024'),
        quality: options.quality ?? 'standard',
        style: options.style ?? 'vivid',
        response_format: 'b64_json',
      });

      const buffers: Buffer[] = [];
      const imageData = response.data ?? [];

      for (const image of imageData) {
        if (image.b64_json) {
          buffers.push(Buffer.from(image.b64_json, 'base64'));
        } else if (image.url) {
          const response_ = await fetch(image.url);
          const arrayBuffer = await response_.arrayBuffer();
          buffers.push(Buffer.from(arrayBuffer));
        }
      }

      if (buffers.length === 0) {
        throw new ProviderError('OpenAI', 'No images generated');
      }

      return buffers;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        'OpenAI DALL-E',
        error instanceof Error ? error.message : 'Unknown image generation error',
      );
    }
  }

  private parseSize(size: string): '1024x1024' | '1792x1024' | '1024x1792' {
    const validSizes = ['1024x1024', '1792x1024', '1024x1792'] as const;
    if (validSizes.includes(size as typeof validSizes[number])) {
      return size as typeof validSizes[number];
    }
    return '1024x1024';
  }
}
