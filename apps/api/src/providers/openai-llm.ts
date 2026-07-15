import OpenAI from 'openai';
import type { LLMProvider, LLMOptions } from '@creative-engine/shared';
import { ProviderError } from '@creative-engine/shared';
import type { z } from 'zod';

export class OpenAILlmProvider implements LLMProvider {
  public readonly name = 'openai';
  private readonly client: OpenAI;
  private readonly defaultModel: string;

  constructor(apiKey: string, defaultModel = 'gpt-4o') {
    this.client = new OpenAI({ apiKey });
    this.defaultModel = defaultModel;
  }

  async generate(prompt: string, options?: LLMOptions): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: options?.model ?? this.defaultModel,
        messages: [{ role: 'user', content: prompt }],
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new ProviderError('OpenAI', 'Empty response from LLM');
      }

      return content;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        'OpenAI',
        error instanceof Error ? error.message : 'Unknown LLM error',
      );
    }
  }

  async generateJSON<T>(
    prompt: string,
    options?: LLMOptions,
    schema?: z.ZodSchema<T>,
  ): Promise<T> {
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY valid JSON. No markdown, no explanation.`;
    const raw = await this.generate(jsonPrompt, {
      ...options,
      temperature: options?.temperature ?? 0.3,
    });

    try {
      const cleaned = this.extractJson(raw);
      const parsed = JSON.parse(cleaned) as T;
      if (schema) {
        return schema.parse(parsed) as T;
      }
      return parsed;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        'OpenAI',
        error instanceof SyntaxError
          ? 'Failed to parse JSON response from LLM'
          : `Schema validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private extractJson(raw: string): string {
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch?.[1]) return jsonMatch[1].trim();
    const braceMatch = raw.match(/\{[\s\S]*\}/);
    if (braceMatch) return braceMatch[0];
    return raw.trim();
  }
}
