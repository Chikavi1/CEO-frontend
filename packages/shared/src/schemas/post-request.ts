import { z } from 'zod';
import { PLATFORMS } from '../types/platform';

export const PostRequestSchema = z.object({
  topic: z.string().min(1, 'Topic is required').max(500),
  platform: z.enum(PLATFORMS),
  slides: z.number().int().min(1).max(10),
  style: z.string().min(1).max(100),
  brand: z.object({
    name: z.string().min(1).max(100),
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color'),
    secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color'),
  }),
});

export type PostRequestInput = z.infer<typeof PostRequestSchema>;
