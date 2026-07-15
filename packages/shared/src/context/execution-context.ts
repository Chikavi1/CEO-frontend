import type { PostRequest, JobStatus } from '../types/post';
import type { PlanResult, ResearchResult, CopyResult, ImageResult, LayoutResult, ValidationResult, ExportResult } from '../types/results';

export class ExecutionContext {
  public readonly jobId: string;
  public readonly request: PostRequest;
  public status: JobStatus;
  public plan: PlanResult | null = null;
  public research: ResearchResult | null = null;
  public copy: CopyResult | null = null;
  public images: ImageResult | null = null;
  public layout: LayoutResult | null = null;
  public validation: ValidationResult | null = null;
  public export: ExportResult | null = null;
  public readonly errors: ExecutionError[] = [];
  public readonly timestamps: Record<string, string> = {};
  public workspacePath: string;

  constructor(jobId: string, request: PostRequest, workspacePath: string) {
    this.jobId = jobId;
    this.request = request;
    this.status = 'processing';
    this.workspacePath = workspacePath;
    this.recordTimestamp('created');
  }

  recordTimestamp(label: string): void {
    this.timestamps[label] = new Date().toISOString();
  }

  addError(agent: string, message: string, code?: string): void {
    this.errors.push(new ExecutionError(agent, message, code));
    this.status = 'failed';
  }
}

export class ExecutionError {
  public readonly agent: string;
  public readonly message: string;
  public readonly code?: string;
  public readonly timestamp: string;

  constructor(agent: string, message: string, code?: string) {
    this.agent = agent;
    this.message = message;
    this.code = code;
    this.timestamp = new Date().toISOString();
  }
}
