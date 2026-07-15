import type { PlatformSpec, SlideTemplate } from '@creative-engine/shared';

export const LINKEDIN_SPEC: PlatformSpec = {
  name: 'linkedin',
  label: 'LinkedIn',
  aspectRatio: '1200:627',
  maxCharacters: 3000,
  maxSlides: 10,
};

export const LINKEDIN_TEMPLATES: Record<string, SlideTemplate> = {
  minimal: {
    name: 'minimal',
    platform: 'linkedin',
    width: 1200,
    height: 627,
    elements: [
      { type: 'background', x: 0, y: 0, width: 1200, height: 627, style: { fill: '%secondaryColor%' } },
      { type: 'title', x: 80, y: 80, width: 1040, height: 100, style: { fontSize: '48px', fontWeight: '800', color: '%primaryColor%' } },
      { type: 'subtitle', x: 80, y: 200, width: 1040, height: 60, style: { fontSize: '24px', fontWeight: '400', color: '%primaryColor%', opacity: '0.8' } },
      { type: 'body', x: 80, y: 280, width: 700, height: 200, style: { fontSize: '20px', lineHeight: '1.5', color: '%primaryColor%' } },
      { type: 'image', x: 820, y: 80, width: 300, height: 467, style: { borderRadius: '12px' } },
      { type: 'shape', x: 0, y: 560, width: 1200, height: 67, style: { fill: '%primaryColor%' } },
    ],
  },
};

export const LINKEDIN_STYLES = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSize: {
    title: 48,
    subtitle: 24,
    body: 20,
    cta: 18,
  },
};
