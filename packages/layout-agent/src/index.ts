import { mkdir, writeFile, cp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { execa } from 'execa';
import type { Agent, ExecutionContext } from '@creative-engine/shared';

interface HyperframesConfig {
  totalDuration: number;
  slideDuration: number;
  width: number;
  height: number;
}

export class LayoutAgent implements Agent {
  public readonly name = 'layout-agent';

  constructor() {}  

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('layout:start');

    const hfDir = join(context.workspacePath, 'hyperframes');
    const assetsDir = join(context.workspacePath, 'assets');
    const hfAssetsDir = join(hfDir, 'assets');

    await mkdir(hfDir, { recursive: true });
    await mkdir(hfAssetsDir, { recursive: true });

    const config = this.getConfig(context);
    const slides = context.images?.slides ?? context.copy?.slides ?? context.plan?.slides ?? [];

    await this.copyAssets(assetsDir, hfAssetsDir);

    const css = this.generateStyles(context);
    await writeFile(join(hfDir, 'styles.css'), css);

    const html = this.generateHtml(slides, context, config);
    await writeFile(join(hfDir, 'index.html'), html);

    const lintPassed = await this.runLintFixLoop(hfDir);

    let renderedVideo: string | undefined;
    if (lintPassed) {
      renderedVideo = await this.render(hfDir, context);
    } else {
      context.addError('layout-agent', 'HyperFrames lint failed after retries');
    }

    const slidePaths = slides.map((s) => join(hfAssetsDir, `slide-${String(s.index).padStart(2, '0')}.png`));

    context.layout = {
      hyperframesPath: hfDir,
      renderedVideo,
      slidePaths: slidePaths.filter((p) => existsSync(p)),
      lintPassed,
    };

    context.recordTimestamp('layout:end');
    return context;
  }

  private getConfig(context: ExecutionContext): HyperframesConfig {
    const slideCount = context.request.slides;
    const slideDuration = 5;
    return {
      totalDuration: slideCount * slideDuration,
      slideDuration,
      width: 1080,
      height: 1080,
    };
  }

  private async copyAssets(srcDir: string, destDir: string): Promise<void> {
    if (!existsSync(srcDir)) return;
    try {
      await cp(srcDir, destDir, { recursive: true, force: true });
    } catch {
      // Source directory may be empty or inaccessible - continue
    }
  }

  private generateStyles(context: ExecutionContext): string {
    const { primaryColor, secondaryColor } = context.request.brand;
    const fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

    return `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: ${fontFamily};
  background: ${secondaryColor};
  color: ${primaryColor};
}

.clip {
  position: relative;
  width: 1080px;
  height: 1080px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px;
  background: ${secondaryColor};
}

.clip .brand-name {
  position: absolute;
  top: 30px;
  left: 60px;
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: ${primaryColor};
  opacity: 0.6;
}

.clip .slide-number {
  position: absolute;
  bottom: 30px;
  right: 60px;
  font-size: 12px;
  color: ${primaryColor};
  opacity: 0.4;
}

.clip h1 {
  font-size: 64px;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 20px;
  text-align: center;
  color: ${primaryColor};
}

.clip h2 {
  font-size: 36px;
  font-weight: 600;
  line-height: 1.2;
  margin-bottom: 16px;
  text-align: center;
  color: ${primaryColor};
}

.clip p {
  font-size: 28px;
  line-height: 1.4;
  text-align: center;
  max-width: 900px;
  color: ${primaryColor};
}

.clip .cta {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 40px;
  background: ${primaryColor};
  color: ${secondaryColor};
  font-size: 20px;
  font-weight: 700;
  border-radius: 50px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.clip .slide-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -1;
}

.clip .overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, ${primaryColor}40 0%, ${secondaryColor}80 100%);
  z-index: 0;
}

.clip .content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.clip.cover h1 {
  font-size: 72px;
  font-weight: 900;
}

.clip.cover .subtitle {
  font-size: 24px;
  opacity: 0.8;
  margin-top: 10px;
}

.clip.image-right {
  flex-direction: row;
}

.clip.image-right .content {
  width: 50%;
  align-items: flex-start;
  padding-right: 40px;
}

.clip.image-right .image-container {
  width: 50%;
  height: 100%;
}

.clip.image-right .image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bg-primary { background: ${primaryColor}; color: ${secondaryColor}; }
.bg-secondary { background: ${secondaryColor}; color: ${primaryColor}; }
.text-primary { color: ${primaryColor}; }
.text-secondary { color: ${secondaryColor}; }
.brand-accent { color: ${primaryColor}; }
`;
  }

  private generateHtml(
    slides: Array<{ index: number; title: string; subtitle?: string; body: string; cta?: string; imagePath?: string }>,
    context: ExecutionContext,
    config: HyperframesConfig,
  ): string {
    const { name: brandName } = context.request.brand;
    const totalDuration = config.totalDuration;

    const slideParts = slides.map((slide, i) => {
      const startTime = i * config.slideDuration;
      const hasImage = slide.imagePath && existsSync(slide.imagePath);
      const imageSrc = hasImage
        ? `./assets/slide-${String(slide.index).padStart(2, '0')}.png`
        : null;
      const isFirst = i === 0;
      const isLast = i === slides.length - 1;

      return `  <div class="clip ${isFirst ? 'cover' : ''}" data-duration="${config.slideDuration}" data-start="${startTime}">
    <div class="brand-name">${brandName}</div>
    ${isFirst ? `
    <div class="content">
      <h1>${this.escapeHtml(slide.title)}</h1>
      ${slide.subtitle ? `<p class="subtitle">${this.escapeHtml(slide.subtitle)}</p>` : ''}
      ${slide.body ? `<p>${this.escapeHtml(slide.body)}</p>` : ''}
    </div>` : `
    ${imageSrc ? `<img class="slide-image" src="${imageSrc}" alt="Slide ${slide.index + 1}">` : ''}
    <div class="overlay"></div>
    <div class="content">
      <h2>${this.escapeHtml(slide.title)}</h2>
      ${slide.subtitle ? `<p>${this.escapeHtml(slide.subtitle)}</p>` : ''}
      <p>${this.escapeHtml(slide.body)}</p>
      ${isLast && slide.cta ? `<div class="cta">${this.escapeHtml(slide.cta)}</div>` : ''}
    </div>`}
    <div class="slide-number">${slide.index + 1} / ${slides.length}</div>
  </div>`;
    });

    return `<!DOCTYPE html>
<html lang="en" data-duration="${totalDuration}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.escapeHtml(context.request.topic)} - ${brandName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
${slideParts.join('\n')}
</body>
</html>`;
  }

  private async runLintFixLoop(hfDir: string, maxRetries = 3): Promise<boolean> {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const result = await execa('npx', ['hyperframes', 'lint'], {
        cwd: hfDir,
        timeout: 30_000,
        reject: false,
      });

      if (result.exitCode === 0) return true;

      if (attempt < maxRetries - 1) {
        await this.autoFix(hfDir);
      }
    }
    return false;
  }

  private async autoFix(hfDir: string): Promise<void> {
    const htmlPath = join(hfDir, 'index.html');
    try {
      let html = await readFile(htmlPath, 'utf-8');
      html = html.replace(/data-duration=""/g, 'data-duration="5"');
      html = html.replace(/data-start=""/g, 'data-start="0"');
      html = html.replace(/class="clip\s*"/g, (match) => {
        return match.includes('data-duration')
          ? match
          : match.replace('clip', 'clip" data-duration="5"');
      });
      await writeFile(htmlPath, html);
    } catch {
      // Best-effort fix
    }
  }

  private async render(hfDir: string, _context: ExecutionContext): Promise<string | undefined> {
    try {
      const result = await execa('npx', ['hyperframes', 'render'], {
        cwd: hfDir,
        timeout: 120_000,
      });
      const outputMatch = result.stdout.match(/output:?\s*(.+?\.(mp4|webm))/i);
      return outputMatch?.[1] ?? join(hfDir, 'output.mp4');
    } catch {
      const fallbackPath = join(hfDir, 'output.mp4');
      return fallbackPath;
    }
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
