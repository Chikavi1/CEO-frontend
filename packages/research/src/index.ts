import type { Agent, ExecutionContext, LLMProvider, ResearchResult } from '@creative-engine/shared';

const RESEARCH_PROMPT = `You are a research analyst. Given a topic and context, research key points, trends, and insights.

Return ONLY valid JSON with this exact structure:
{
  "summary": "string - 2-3 sentence summary of the topic",
  "keyPoints": ["string - 3-5 key talking points"],
  "sources": ["string - relevant sources or references"],
  "trends": ["string - current trends related to this topic"]
}

Base your response on general knowledge. Be factual and specific.`;

export class ResearchAgent implements Agent {
  public readonly name = 'research';
  private readonly llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async execute(context: ExecutionContext): Promise<ExecutionContext> {
    context.recordTimestamp('research:start');

    const prompt = this.buildPrompt(context);
    const result = await this.llm.generateJSON<ResearchResult>(prompt, {
      temperature: 0.3,
      maxTokens: 1500,
    });

    context.research = result;
    context.recordTimestamp('research:end');

    return context;
  }

  private buildPrompt(context: ExecutionContext): string {
    const { topic, platform } = context.request;
    const strategy = context.plan?.contentStrategy ?? '';

    return `${RESEARCH_PROMPT}

Topic: "${topic}"
Platform: ${platform}
Content strategy: ${strategy}`;
  }
}
