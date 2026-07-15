export const PLATFORMS = ['linkedin', 'instagram', 'twitter'] as const;

export type Platform = (typeof PLATFORMS)[number];

export interface PlatformSpec {
  readonly name: Platform;
  readonly label: string;
  readonly aspectRatio: string;
  readonly maxCharacters: number;
  readonly maxSlides: number;
}

export const PLATFORM_SPECS: Record<Platform, PlatformSpec> = {
  linkedin: {
    name: 'linkedin',
    label: 'LinkedIn',
    aspectRatio: '1200:627',
    maxCharacters: 3000,
    maxSlides: 10,
  },
  instagram: {
    name: 'instagram',
    label: 'Instagram',
    aspectRatio: '1080:1080',
    maxCharacters: 2200,
    maxSlides: 10,
  },
  twitter: {
    name: 'twitter',
    label: 'X (Twitter)',
    aspectRatio: '1200:675',
    maxCharacters: 280,
    maxSlides: 4,
  },
};
