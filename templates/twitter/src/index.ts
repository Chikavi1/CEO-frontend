import type { PlatformSpec, SlideTemplate } from '@creative-engine/shared';

export const TWITTER_SPEC: PlatformSpec = {
  name: 'twitter',
  label: 'X (Twitter)',
  aspectRatio: '1200:675',
  maxCharacters: 280,
  maxSlides: 4,
};

export const TWITTER_TEMPLATES: Record<string, SlideTemplate> = {
  minimal: {
    name: 'minimal',
    platform: 'twitter',
    width: 1200,
    height: 675,
    elements: [
      { type: 'background', x: 0, y: 0, width: 1200, height: 675, style: { fill: '%secondaryColor%' } },
      { type: 'title', x: 80, y: 80, width: 1040, height: 100, style: { fontSize: '52px', fontWeight: '800', color: '%primaryColor%' } },
      { type: 'body', x: 80, y: 220, width: 700, height: 300, style: { fontSize: '28px', lineHeight: '1.4', color: '%primaryColor%' } },
      { type: 'image', x: 820, y: 80, width: 300, height: 515, style: { borderRadius: '12px' } },
      { type: 'cta', x: 80, y: 560, width: 300, height: 55, style: { fontSize: '20px', fontWeight: '700', backgroundColor: '%primaryColor%', color: '%secondaryColor%', borderRadius: '28px', textAlign: 'center' } },
    ],
  },
};

export const TWITTER_STYLES = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSize: {
    title: 52,
    subtitle: 24,
    body: 28,
    cta: 20,
  },
};
