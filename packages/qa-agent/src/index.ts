import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Agent, ExecutionContext, ValidationCheck } from '@creative-engine/shared';

export class QAAgent implements Agent {
  public readonly name = 'qa-agent';

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('qa:start');

    const checks: ValidationCheck[] = [
      this.checkTitleOverflow(context),
      this.checkImageExistence(context),
      this.checkMissingAssets(context),
      this.checkRenderOutput(context),
      this.checkSlideCount(context),
      this.checkCopyPresence(context),
      this.checkImagePrompts(context),
    ];

    const passed = checks.every((c) => c.passed);

    context.validation = {
      passed,
      checks,
    };

    if (!passed) {
      const errors = checks.filter((c) => !c.passed && c.severity === 'error');
      if (errors.length > 0) {
        context.addError(
          'qa-agent',
          `QA failed: ${errors.map((e) => e.name).join(', ')}`,
        );
      }
    }

    context.recordTimestamp('qa:end');
    return context;
  }

  private checkTitleOverflow(context: ExecutionContext): ValidationCheck {
    const slides = context.copy?.slides ?? context.plan?.slides ?? [];
    const platformMax: Record<string, number> = {
      linkedin: 200,
      instagram: 150,
      twitter: 100,
    };
    const maxLength = platformMax[context.request.platform] ?? 200;

    const overflowing = slides.filter((s) => s.title.length > maxLength);
    return {
      name: 'title-overflow',
      passed: overflowing.length === 0,
      severity: 'error',
      message:
        overflowing.length > 0
          ? `${overflowing.length} slide(s) have titles exceeding ${maxLength} chars`
          : undefined,
    };
  }

  private checkImageExistence(context: ExecutionContext): ValidationCheck {
    if (!context.images?.assetPaths) {
      return {
        name: 'image-existence',
        passed: false,
        severity: 'error',
        message: 'No images were generated',
      };
    }

    const missing = context.images.assetPaths.filter((p) => !existsSync(p));
    return {
      name: 'image-existence',
      passed: missing.length === 0,
      severity: 'error',
      message:
        missing.length > 0
          ? `${missing.length} image(s) missing from disk`
          : undefined,
    };
  }

  private checkMissingAssets(context: ExecutionContext): ValidationCheck {
    const requiredFiles = ['index.html', 'styles.css'];
    const hfPath = context.layout?.hyperframesPath;
    if (!hfPath) {
      return {
        name: 'missing-assets',
        passed: false,
        severity: 'error',
        message: 'No hyperframes project directory',
      };
    }

    const missing = requiredFiles.filter(
      (f) => !existsSync(join(hfPath, f)),
    );
    return {
      name: 'missing-assets',
      passed: missing.length === 0,
      severity: 'error',
      message:
        missing.length > 0
          ? `Missing files: ${missing.join(', ')}`
          : undefined,
    };
  }

  private checkRenderOutput(context: ExecutionContext): ValidationCheck {
    const videoPath = context.layout?.renderedVideo;
    if (!videoPath) {
      return {
        name: 'render-output',
        passed: false,
        severity: 'warning',
        message: 'No rendered video path available',
      };
    }

    return {
      name: 'render-output',
      passed: existsSync(videoPath),
      severity: 'error',
      message: existsSync(videoPath) ? undefined : `Rendered video not found at ${videoPath}`,
    };
  }

  private checkSlideCount(context: ExecutionContext): ValidationCheck {
    const expected = context.request.slides;
    const actual = context.layout?.slidePaths.length ?? 0;

    return {
      name: 'slide-count',
      passed: actual === expected,
      severity: 'error',
      message:
        actual !== expected
          ? `Expected ${expected} slides, got ${actual}`
          : undefined,
    };
  }

  private checkCopyPresence(context: ExecutionContext): ValidationCheck {
    const hasCopy = context.copy !== null && context.copy !== undefined;
    return {
      name: 'copy-presence',
      passed: hasCopy,
      severity: 'error',
      message: hasCopy ? undefined : 'Copy was not generated',
    };
  }

  private checkImagePrompts(context: ExecutionContext): ValidationCheck {
    const slides = context.plan?.slides ?? [];
    const slidesWithoutPrompts = slides.filter((s) => !s.imagePrompt);

    return {
      name: 'image-prompts',
      passed: slidesWithoutPrompts.length === 0,
      severity: 'warning',
      message:
        slidesWithoutPrompts.length > 0
          ? `${slidesWithoutPrompts.length} slide(s) missing image prompts`
          : undefined,
    };
  }
}
