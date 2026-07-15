import { describe, it, expect } from 'vitest';
import { ExecutionContext } from './execution-context';

describe('ExecutionContext', () => {
  const mockRequest = {
    topic: 'Test Topic',
    platform: 'linkedin' as const,
    slides: 3,
    style: 'minimal',
    brand: {
      name: 'TestBrand',
      primaryColor: '#000000',
      secondaryColor: '#ffffff',
    },
  };

  it('creates context with processing status', () => {
    const ctx = new ExecutionContext('job-1', mockRequest, '/tmp/workspace/job-1');
    expect(ctx.jobId).toBe('job-1');
    expect(ctx.status).toBe('processing');
    expect(ctx.request.topic).toBe('Test Topic');
  });

  it('records timestamps', () => {
    const ctx = new ExecutionContext('job-1', mockRequest, '/tmp/workspace/job-1');
    ctx.recordTimestamp('test');
    expect(ctx.timestamps.test).toBeDefined();
    expect(() => new Date(ctx.timestamps.test)).not.toThrow();
  });

  it('adds errors and sets failed status', () => {
    const ctx = new ExecutionContext('job-1', mockRequest, '/tmp/workspace/job-1');
    ctx.addError('test-agent', 'Something went wrong', 'ERR_001');
    expect(ctx.status).toBe('failed');
    expect(ctx.errors).toHaveLength(1);
    expect(ctx.errors[0].agent).toBe('test-agent');
    expect(ctx.errors[0].code).toBe('ERR_001');
  });
});
