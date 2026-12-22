import type { Metadata } from 'next';

export const SITE = 'https://cumbreal.vercel.app';

// A page's openGraph replaces the layout's whole object, so every route builds its own from this.
export const og = (title: string, description: string, url: string): Metadata['openGraph'] => ({
  type: 'website',
  locale: 'es_SV',
  siteName: 'Cumbreal',
  title,
  description,
  url,
  images: [{ url: '/brand/landscapes/cumbreal-summit.webp', width: 1600, height: 893, alt: 'Montañas de papel recortado con un sendero hacia la cumbre' }],
});
