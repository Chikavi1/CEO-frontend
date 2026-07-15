import { z } from 'zod';

export const BrandSchema = z.object({
  name: z.string().min(1).max(100),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export const PlanNodeSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  dependsOn: z.array(z.string()).default([]),
  config: z.record(z.unknown()).optional(),
});

export const PlanSchema = z.object({
  objective: z.string().min(1).max(500),
  platform: z.enum(['linkedin', 'instagram', 'twitter']),
  deliverables: z.array(z.string()).min(1),
  nodes: z.array(PlanNodeSchema).min(1),
  estimatedOutputs: z.array(z.string()),
});

export const CreatePlanRequestSchema = z.object({
  goal: z.string().min(1).max(1000),
});

export const ExecuteTaskRequestSchema = z.object({
  type: z.string().min(1),
  parameters: z.record(z.unknown()).default({}),
});

export const TaskMetricsSchema = z.object({
  durationMs: z.number(),
  tokensUsed: z.number().optional(),
});

export const ExecuteTaskResponseSchema = z.object({
  jobId: z.string().uuid(),
  taskId: z.string(),
  status: z.enum(['completed', 'failed']),
  output: z.record(z.unknown()),
  assets: z.array(z.string()),
  metrics: TaskMetricsSchema.optional(),
});

export const CreateWorkflowRequestSchema = z.object({
  plan: PlanSchema,
  parameters: z.record(z.unknown()).default({}),
});

export const WorkflowNodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  dependsOn: z.array(z.string()),
});

export const CreateWorkflowResponseSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['pending', 'running', 'completed', 'failed']),
  plan: z.array(WorkflowNodeSchema),
});

export const JobStatusSchema = z.enum(['pending', 'running', 'completed', 'failed']);

export const GetJobResponseSchema = z.object({
  id: z.string().uuid(),
  status: JobStatusSchema,
  progress: z.number().int().min(0).max(100),
  currentTask: z.string().nullable(),
  error: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
});

export const AssetCollectionResponseSchema = z.object({
  images: z.array(z.string()),
  videos: z.array(z.string()),
  documents: z.array(z.string()),
  thumbnails: z.array(z.string()),
  audio: z.array(z.string()),
  metadata: z.array(z.record(z.unknown())),
});

export const CreatePublicationRequestSchema = z.object({
  assetId: z.string().min(1),
  platform: z.enum(['linkedin', 'instagram', 'facebook', 'tiktok', 'x', 'youtube']),
  scheduleAt: z.string().datetime().optional(),
  caption: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const CreatePublicationResponseSchema = z.object({
  id: z.string().uuid(),
  assetId: z.string(),
  platform: z.string(),
  status: z.enum(['pending', 'published', 'failed']),
  url: z.string().url().optional(),
  publishedAt: z.string().datetime().optional(),
  createdAt: z.string().datetime(),
});

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  version: z.string(),
  uptime: z.number(),
  timestamp: z.string().datetime(),
});

export const ProblemDetailsSchema = z.object({
  type: z.string().url().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string(),
  instance: z.string().optional(),
  errors: z.record(z.array(z.string())).optional(),
});
