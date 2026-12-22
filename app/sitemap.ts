import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/meta';
import { PATHWAYS, routeHref } from '@/lib/pathways';

// /resultados and /mi-recorrido are personal and noindex, so they stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/explorar', ...PATHWAYS.map((p) => routeHref(p.id)), '/instituciones', '/privacidad'].map((path) => ({ url: SITE + path }));
}
