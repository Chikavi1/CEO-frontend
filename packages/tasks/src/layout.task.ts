import { mkdir, writeFile, cp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { execa } from 'execa';
import type { Task, TaskInput, TaskResult } from '@creative-engine/shared';

export class LayoutTask implements Task {
  public readonly id = 'layout.hyperframes';

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const slides = input.parameters.slides as Array<Record<string, unknown>> ?? [];
    const brand = input.parameters.brand as Record<string, string> ?? {};
    const goal = input.parameters.goal as string ?? '';

    const hfDir = join(input.workspacePath, 'hyperframes');
    const assetsDir = join(input.workspacePath, 'assets');
    const hfAssetsDir = join(hfDir, 'assets');
    await mkdir(hfDir, { recursive: true });
    await mkdir(hfAssetsDir, { recursive: true });

    if (existsSync(assetsDir)) {
      try { await cp(assetsDir, hfAssetsDir, { recursive: true, force: true }); }
      catch { /* best effort */ }
    }

    const slideDuration = 5;
    const totalDuration = slides.length * slideDuration;
    const primaryColor = brand.primaryColor ?? '#000000';
    const secondaryColor = brand.secondaryColor ?? '#ffffff';

    const css = this.generateStyles(primaryColor, secondaryColor);
    await writeFile(join(hfDir, 'styles.css'), css);

    const html = this.generateHtml(slides, goal, brand.name ?? '', totalDuration, slideDuration);
    await writeFile(join(hfDir, 'index.html'), html);

    const lintPassed = await this.runLintFixLoop(hfDir);
    let renderedVideo: string | undefined;
    if (lintPassed) {
      renderedVideo = await this.render(hfDir);
    }

    const slidePaths = slides.map((s) =>
      join(hfAssetsDir, `slide-${String(s.index as number ?? 0).padStart(2, '0')}.png`),
    ).filter((p) => existsSync(p));

    return {
      taskId: this.id,
      status: lintPassed ? 'completed' : 'failed',
      output: {
        hyperframesPath: hfDir,
        renderedVideo,
        slidePaths,
        lintPassed,
      },
      assets: renderedVideo && existsSync(renderedVideo) ? [renderedVideo] : [],
      error: lintPassed ? undefined : 'Lint failed after retries',
      metrics: { durationMs: Date.now() - startTime },
    };
  }

  private generateStyles(primary: string, secondary: string): string {
    return `*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',sans-serif;background:${secondary};color:${primary}}
.clip{position:relative;width:1080px;height:1080px;overflow:hidden;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:60px;background:${secondary}}
.clip .brand{position:absolute;top:30px;left:60px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:2px;opacity:.6;color:${primary}}
.clip .num{position:absolute;bottom:30px;right:60px;font-size:12px;opacity:.4;color:${primary}}
.clip h1{font-size:64px;font-weight:800;line-height:1.1;margin-bottom:20px;text-align:center;color:${primary}}
.clip h2{font-size:36px;font-weight:600;line-height:1.2;margin-bottom:16px;text-align:center;color:${primary}}
.clip p{font-size:28px;line-height:1.4;text-align:center;max-width:900px;color:${primary}}
.clip .cta{position:absolute;bottom:80px;left:50%;transform:translateX(-50%);padding:16px 40px;background:${primary};color:${secondary};font-size:20px;font-weight:700;border-radius:50px;text-transform:uppercase;letter-spacing:1px}
.clip .slide-image{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:-1}
.clip .overlay{position:absolute;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,${primary}40,${secondary}80);z-index:0}
.clip .content{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;width:100%}
.clip.cover h1{font-size:72px;font-weight:900}
.clip.cover .sub{font-size:24px;opacity:.8;margin-top:10px}`;
  }

  private generateHtml(
    slides: Array<Record<string, unknown>>,
    goal: string,
    brandName: string,
    totalDuration: number,
    slideDuration: number,
  ): string {
    const parts = slides.map((s, i) => {
      const start = i * slideDuration;
      const img = s.imagePath
        ? `<img class="slide-image" src="./assets/slide-${String(i).padStart(2, '0')}.png" alt="">`
        : '';
      const isFirst = i === 0;
      const isLast = i === slides.length - 1;
      const cta = isLast && s.cta ? `<div class="cta">${this.esc(s.cta as string)}</div>` : '';

      if (isFirst) {
        return `<div class="clip cover" data-duration="${slideDuration}" data-start="${start}">
<div class="brand">${this.esc(brandName)}</div>
<div class="content">
<h1>${this.esc(s.title as string)}</h1>
${s.subtitle ? `<p class="sub">${this.esc(s.subtitle as string)}</p>` : ''}
<p>${this.esc(s.body as string)}</p>
</div>
<div class="num">${i + 1} / ${slides.length}</div>
</div>`;
      }

      return `<div class="clip" data-duration="${slideDuration}" data-start="${start}">
${img}
<div class="overlay"></div>
<div class="brand">${this.esc(brandName)}</div>
<div class="content">
<h2>${this.esc(s.title as string)}</h2>
<p>${this.esc(s.body as string)}</p>
${cta}
</div>
<div class="num">${i + 1} / ${slides.length}</div>
</div>`;
    });

    return `<!DOCTYPE html>
<html lang="en" data-duration="${totalDuration}">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${this.esc(goal)}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet"><link rel="stylesheet" href="styles.css"></head>
<body>${parts.join('\n')}</body></html>`;
  }

  private async runLintFixLoop(hfDir: string, maxRetries = 3): Promise<boolean> {
    for (let a = 0; a < maxRetries; a++) {
      const r = await execa('npx', ['hyperframes', 'lint'], { cwd: hfDir, timeout: 30_000, reject: false });
      if (r.exitCode === 0) return true;
      if (a < maxRetries - 1) await this.autoFix(hfDir);
    }
    return false;
  }

  private async autoFix(hfDir: string): Promise<void> {
    try {
      let html = await readFile(join(hfDir, 'index.html'), 'utf-8');
      html = html.replace(/data-duration=""/g, 'data-duration="5"');
      html = html.replace(/data-start=""/g, 'data-start="0"');
      await writeFile(join(hfDir, 'index.html'), html);
    } catch { /* best effort */ }
  }

  private async render(hfDir: string): Promise<string | undefined> {
    try {
      const r = await execa('npx', ['hyperframes', 'render'], { cwd: hfDir, timeout: 120_000 });
      const m = r.stdout.match(/output:?\s*(.+?\.(mp4|webm))/i);
      return m?.[1] ?? join(hfDir, 'output.mp4');
    } catch {
      return join(hfDir, 'output.mp4');
    }
  }

  private esc(t: string): string {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}
