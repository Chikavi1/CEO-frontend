import type { Task, TaskInput, TaskResult, LLMProvider } from '@creative-engine/shared';

const RESEARCH_PROMPT = `You are a research analyst. Given a goal and platform, produce key points, trends, and insights.

Return valid JSON only:
{
  "summary": "string",
  "keyPoints": ["string"],
  "trends": ["string"],
  "sources": ["string"]
}`;

export class ResearchTask implements Task {
  public readonly id = 'research.web';
  private readonly llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async execute(input: TaskInput): Promise<TaskResult> {
    const startTime = Date.now();
    const goal = input.parameters.goal as string ?? '';
    const platform = input.parameters.platform as string ?? '';

    const prompt = `${RESEARCH_PROMPT}\n\nGoal: "${goal}"\nPlatform: ${platform}`;

    const raw = await this.llm.generate(prompt, { temperature: 0.3, maxTokens: 1500 });
    const cleaned = this.extractJson(raw);
    const result = JSON.parse(cleaned) as Record<string, unknown>;

    return {
      taskId: this.id,
      status: 'completed',
      output: {
        summary: result.summary ?? '',
        keyPoints: result.keyPoints ?? [],
        trends: result.trends ?? [],
        sources: result.sources ?? [],
      },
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
