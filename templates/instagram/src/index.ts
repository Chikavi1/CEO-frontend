import type { PlatformSpec, SlideTemplate } from '@creative-engine/shared';

export const INSTAGRAM_SPEC: PlatformSpec = {
  name: 'instagram',
  label: 'Instagram',
  aspectRatio: '1080:1080',
  maxCharacters: 2200,
  maxSlides: 10,
};

export const INSTAGRAM_TEMPLATES: Record<string, SlideTemplate> = {
  minimal: {
    name: 'minimal',
    platform: 'instagram',
    width: 1080,
    height: 1080,
    elements: [
      { type: 'background', x: 0, y: 0, width: 1080, height: 1080, style: { fill: '%secondaryColor%' } },
      { type: 'title', x: 60, y: 120, width: 960, height: 120, style: { fontSize: '64px', fontWeight: '900', color: '%primaryColor%', textAlign: 'center' } },
      { type: 'subtitle', x: 60, y: 260, width: 960, height: 60, style: { fontSize: '28px', color: '%primaryColor%', opacity: '0.7', textAlign: 'center' } },
      { type: 'body', x: 80, y: 360, width: 920, height: 400, style: { fontSize: '32px', lineHeight: '1.4', color: '%primaryColor%', textAlign: 'center' } },
      { type: 'image', x: 140, y: 400, width: 800, height: 600, style: { borderRadius: '20px' } },
      { type: 'cta', x: 340, y: 920, width: 400, height: 80, style: { fontSize: '24px', fontWeight: '700', backgroundColor: '%primaryColor%', color: '%secondaryColor%', borderRadius: '40px' } },
    ],
  },
};

export const INSTAGRAM_STYLES = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSize: {
    title: 64,
    subtitle: 28,
    body: 32,
    cta: 24,
  },
};
