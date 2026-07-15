export interface VideoProcessingOptions {
  readonly inputPath: string;
  readonly outputPath: string;
  readonly trim?: { start: number; end: number };
  readonly crop?: { x: number; y: number; width: number; height: number };
  readonly subtitles?: string;
  readonly voiceover?: string;
  readonly quality?: 'draft' | 'good' | 'premium';
}

export interface VideoProvider {
  readonly name: string;
  generate(prompt: string, options?: VideoProcessingOptions): Promise<string>;
  process(options: VideoProcessingOptions): Promise<string>;
}
