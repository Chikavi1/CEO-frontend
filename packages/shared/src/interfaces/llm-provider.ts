import type { z } from 'zod';

export interface LLMOptions {
  readonly temperature?: number;
  readonly maxTokens?: number;
  readonly model?: string;
}

export interface LLMProvider {
  readonly name: string;
  generate(prompt: string, options?: LLMOptions): Promise<string>;
  generateJSON<T>(prompt: string, options?: LLMOptions, schema?: z.ZodSchema<T>): Promise<T>;
}
