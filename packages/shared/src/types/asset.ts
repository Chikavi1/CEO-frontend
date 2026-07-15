export type AssetType = 'image' | 'video' | 'document' | 'thumbnail' | 'audio' | 'metadata';

export interface Asset {
  readonly id: string;
  readonly jobId: string;
  readonly taskId: string;
  readonly type: AssetType;
  readonly path: string;
  readonly mimeType: string;
  readonly fileName: string;
  readonly sizeBytes?: number;
  readonly metadata: Record<string, unknown>;
  readonly createdAt: string;
}

export interface AssetCollection {
  readonly images: Asset[];
  readonly videos: Asset[];
  readonly documents: Asset[];
  readonly thumbnails: Asset[];
  readonly audio: Asset[];
  readonly metadata: Asset[];
}
