import type { Brand } from './brand';
import type { Platform } from './platform';

export interface PostRequest {
  readonly topic: string;
  readonly platform: Platform;
  readonly slides: number;
  readonly style: string;
  readonly brand: Brand;
}

export type JobStatus = 'processing' | 'completed' | 'failed';

export interface SlideAsset {
  readonly index: number;
  readonly imagePath: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly body: string;
  readonly cta?: string;
}

export interface PostResponse {
  readonly status: JobStatus;
  readonly assets?: {
    readonly slides: SlideAsset[];
    readonly video?: string;
  };
  readonly error?: string;
}
