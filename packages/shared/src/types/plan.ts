export interface PlanNode {
  readonly id: string;
  readonly type: string;
  readonly dependsOn: string[];
  readonly config?: Record<string, unknown>;
}

export interface Plan {
  readonly objective: string;
  readonly platform: string;
  readonly deliverables: string[];
  readonly nodes: PlanNode[];
  readonly estimatedOutputs: string[];
}

export const NODE_TYPES = {
  COPY_GENERATE: 'copy.generate',
  IMAGE_GENERATE: 'image.generate',
  IMAGE_EDIT: 'image.edit',
  IMAGE_UPSCALE: 'image.upscale',
  LAYOUT_HYPERFRAMES: 'layout.hyperframes',
  LAYOUT_EXPORT: 'layout.export',
  VIDEO_GENERATE: 'video.generate',
  VIDEO_TRIM: 'video.trim',
  VIDEO_CROP: 'video.crop',
  VIDEO_SUBTITLES: 'video.subtitles',
  VIDEO_VOICE: 'video.voice',
  AUDIO_TTS: 'audio.tts',
  QA_LAYOUT: 'qa.layout',
  QA_IMAGE: 'qa.image',
  QA_VIDEO: 'qa.video',
  RESEARCH_WEB: 'research.web',
  RESEARCH_COMPANY: 'research.company',
  EXPORT: 'export.collect',
} as const;

export type NodeType = (typeof NODE_TYPES)[keyof typeof NODE_TYPES];
