import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import type { FastifyReply } from 'fastify';
import type { JobStore } from '../repository/job.store';

export class AssetController {
  private readonly jobStore: JobStore;
  private readonly workspaceBase: string;

  constructor(jobStore: JobStore, workspaceBase: string) {
    this.jobStore = jobStore;
    this.workspaceBase = workspaceBase;
  }

  async listByJob(jobId: string, reply: FastifyReply): Promise<void> {
    const job = await this.jobStore.findById(jobId);
    if (!job) {
      await reply.code(404).send({ statusCode: 404, error: 'Not Found', message: `Job ${jobId} not found` });
      return;
    }

    const assetsDir = join(this.workspaceBase, 'jobs', jobId, 'assets');
    const images: string[] = [];
    const videos: string[] = [];
    const documents: string[] = [];
    const thumbnails: string[] = [];
    const metadata: Record<string, unknown>[] = [];

    if (existsSync(assetsDir)) {
      const entries = await readdir(assetsDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const fullPath = join(assetsDir, entry.name);
        const ext = entry.name.split('.').pop()?.toLowerCase();
        if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext ?? '')) {
          images.push(fullPath);
        } else if (['mp4', 'webm', 'mov', 'avi'].includes(ext ?? '')) {
          videos.push(fullPath);
        } else {
          documents.push(fullPath);
        }
      }
    }

    const outputDir = join(this.workspaceBase, 'jobs', jobId, 'output');
    if (existsSync(outputDir)) {
      metadata.push({ path: outputDir, type: 'output-directory' });
    }

    await reply.code(200).send({
      images,
      videos,
      documents,
      thumbnails,
      metadata,
    });
  }
}
