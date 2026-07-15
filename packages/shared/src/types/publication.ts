export const PUBLISH_PLATFORMS = [
  'linkedin',
  'instagram',
  'facebook',
  'tiktok',
  'x',
  'youtube',
] as const;

export type PublishPlatform = (typeof PUBLISH_PLATFORMS)[number];

export interface PublicationRequest {
  readonly assetId: string;
  readonly platform: PublishPlatform;
  readonly scheduleAt?: string;
  readonly caption?: string;
  readonly tags?: string[];
}

export type PublicationStatus = 'pending' | 'published' | 'failed';

export interface Publication {
  readonly id: string;
  readonly assetId: string;
  readonly platform: PublishPlatform;
  readonly status: PublicationStatus;
  readonly url?: string;
  readonly error?: string;
  readonly publishedAt?: string;
  readonly createdAt: string;
}
