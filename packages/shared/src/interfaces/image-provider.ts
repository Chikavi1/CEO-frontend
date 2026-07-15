export interface ImageGenerationOptions {
  readonly prompt: string;
  readonly size?: string;
  readonly quality?: 'standard' | 'hd';
  readonly style?: 'vivid' | 'natural';
  readonly n?: number;
}

export interface ImageProvider {
  readonly name: string;
  generate(options: ImageGenerationOptions): Promise<Buffer[]>;
}
