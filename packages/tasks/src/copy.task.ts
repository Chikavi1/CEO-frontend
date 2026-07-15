import type { Task, TaskInput, TaskResult, LLMProvider } from '@creative-engine/shared';

const COPY_PROMPT = `You are a professional copywriter for social media carousels.
Given slide descriptions, a goal, and a platform, generate compelling copy for each slide.

Return valid JSON:
{
  "slides": [
    {
      "index": 0,
      "title": "string",
      "subtitle": "string | null",
      "body": "string",
      "cta": "string | null",
      "imagePrompt": "string"
    }
  ],
  "title": "string",
  "cta": "string"
}

Rules:
- LinkedIn: professional, 150-300 chars per body
- Instagram: inspirational, 100-200 chars per body
- Twitter: under 280 chars each
- Each slide has one clear message
- CTA must be action-oriented`;

export class CopyTask implements Task {
  public readonly id = 'copy.generate';
  private readonly llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const goal = input.parameters.goal as string ?? '';
    const platform = input.parameters.platform as string ?? '';
    const slideCount = (input.parameters.slideCount as number) ?? 5;
    const style = (input.parameters.style as string) ?? 'minimal';
    const brand = input.parameters.brand as Record<string, string> ?? {};
    const research = input.parameters.research as Record<string, unknown> | undefined;
    const researchSection = research
      ? `\nKey points: ${(research.keyPoints as string[] ?? []).join(', ')}`
      : '';

    const prompt = `${COPY_PROMPT}

Goal: "${goal}"
Platform: ${platform}
Slides: ${slideCount}
Style: ${style}
Brand: ${brand.name ?? ''}${researchSection}`;

    const raw = await this.llm.generate(prompt, { temperature: 0.8, maxTokens: 3000 });
    const cleaned = this.extractJson(raw);
    const result = JSON.parse(cleaned) as Record<string, unknown>;

    return {
      taskId: this.id,
      status: 'completed',
      output: result as Record<string, unknown>,
      assets: [],
      metrics: { durationMs: Date.now() - startTime },
    };
  }

  private extractJson(raw: string): string {
    const m = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (m?.[1]) return m[1].trim();
    const b = raw.match(/\{[\s\S]*\}/);
    if (b) return b[0];
    return raw.trim();
  }
}
