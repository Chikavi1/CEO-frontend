import { describe, it, expect } from 'vitest';
import { PostRequestSchema } from './post-request';

describe('PostRequestSchema', () => {
  it('validates correct input', () => {
    const result = PostRequestSchema.safeParse({
      topic: 'AI in Healthcare',
      platform: 'linkedin',
      slides: 5,
      style: 'minimal',
      brand: {
        name: 'Nuuk',
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
      },
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid platform', () => {
    const result = PostRequestSchema.safeParse({
      topic: 'Test',
      platform: 'tiktok',
      slides: 3,
      style: 'bold',
      brand: {
        name: 'Test',
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid hex colors', () => {
    const result = PostRequestSchema.safeParse({
      topic: 'Test',
      platform: 'instagram',
      slides: 3,
      style: 'bold',
      brand: {
        name: 'Test',
        primaryColor: 'black',
        secondaryColor: 'white',
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty topic', () => {
    const result = PostRequestSchema.safeParse({
      topic: '',
      platform: 'linkedin',
      slides: 3,
      style: 'minimal',
      brand: {
        name: 'Test',
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects slides out of range', () => {
    const result = PostRequestSchema.safeParse({
      topic: 'Test',
      platform: 'linkedin',
      slides: 15,
      style: 'minimal',
      brand: {
        name: 'Test',
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
      },
    });
    expect(result.success).toBe(false);
  });
});
