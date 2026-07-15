import type { SlideContent } from './slide';

export interface PlanResult {
  readonly slides: SlideContent[];
  readonly contentStrategy: string;
  readonly visualStyle: string;
  readonly assetsRequired: string[];
  readonly slideCount: number;
}

export interface ResearchResult {
  readonly summary: string;
  readonly keyPoints: string[];
  readonly sources: string[];
  readonly trends: string[];
}

export interface CopyResult {
  readonly title: string;
  readonly subtitle?: string;
  readonly body: string;
  readonly cta: string;
  readonly slides: SlideContent[];
}

export interface ImageResult {
  readonly slides: SlideContent[];
  readonly assetPaths: string[];
}

export interface LayoutResult {
  readonly hyperframesPath: string;
  readonly renderedVideo?: string;
  readonly slidePaths: string[];
  readonly lintPassed: boolean;
}

export interface ValidationResult {
  readonly passed: boolean;
  readonly checks: ValidationCheck[];
}

export interface ValidationCheck {
  readonly name: string;
  readonly passed: boolean;
  readonly severity: 'error' | 'warning';
  readonly message?: string;
}

export interface ExportResult {
  readonly outputDir: string;
  readonly files: string[];
  readonly slideAssets: SlideAsset[];
}

export interface SlideAsset {
  readonly index: number;
  readonly imagePath: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly body: string;
  readonly cta?: string;
}
