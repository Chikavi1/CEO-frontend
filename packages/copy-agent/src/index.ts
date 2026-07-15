import type { Agent, ExecutionContext, LLMProvider, CopyResult, SlideContent } from '@creative-engine/shared';

const COPY_PROMPT = `You are a professional copywriter for social media content.
Given a slide plan and platform, generate compelling copy for each slide.

Return ONLY valid JSON with this exact structure:
{
  "title": "string - overall post title",
  "subtitle": "string | null - optional subtitle",
  "body": "string - main body text",
  "cta": "string - call to action",
  "slides": [
    {
      "index": number,
      "title": "string - slide headline",
      "subtitle": "string | null",
      "body": "string - slide content",
      "cta": "string | null",
      "imagePrompt": "string - refined image generation prompt"
    }
  ]
}

Copy rules:
- LinkedIn: professional tone, 150-300 chars per slide body
- Instagram: inspirational/educational, 100-200 chars per slide body
- Twitter: concise, under 280 chars total per slide
- Each slide must have a clear, single message
- Include power words and emotional triggers
- CTA must be action-oriented
- Maintain brand voice consistency across all slides`;

export class CopyAgent implements Agent {
  public readonly name = 'copy-agent';
  private readonly llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('copy:start');

    const prompt = this.buildPrompt(context);
    const result = await this.llm.generateJSON<CopyResult>(prompt, {
      temperature: 0.8,
      maxTokens: 3000,
    });

    context.copy = result;
    context.recordTimestamp('copy:end');

    return context;
  }

  private buildPrompt(context: ExecutionContext): string {
    const { topic, platform, style, brand } = context.request;
    const planSlides = context.plan?.slides
      ?.map((s: SlideContent) => `Slide ${s.index}: ${s.title} - ${s.body}`)
      .join('\n') ?? 'No plan available';

    const researchData = context.research
      ? `\nKey points: ${context.research.keyPoints.join(', ')}\nTrends: ${context.research.trends.join(', ')}`
      : '';

    return `${COPY_PROMPT}

Topic: "${topic}"
Platform: ${platform}
Style: ${style}
Brand name: ${brand.name}
Brand primary color: ${brand.primaryColor}

Slide plan:
${planSlides}
${researchData}`;
  }
}
