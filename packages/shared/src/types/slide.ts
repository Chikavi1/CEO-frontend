export interface SlideContent {
  readonly index: number;
  readonly title: string;
  readonly subtitle?: string;
  readonly body: string;
  readonly cta?: string;
  readonly imagePrompt: string;
  imagePath?: string;
  readonly layout?: Record<string, unknown>;
}

export interface SlideTemplate {
  readonly name: string;
  readonly platform: string;
  readonly width: number;
  readonly height: number;
  readonly elements: SlideElement[];
}

export interface SlideElement {
  readonly type: 'title' | 'subtitle' | 'body' | 'cta' | 'image' | 'shape' | 'background';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly style: Record<string, string | number>;
}
