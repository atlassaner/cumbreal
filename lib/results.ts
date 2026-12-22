import type { DiagnosisResult } from './diagnosis';
import { PATHWAYS, type Pathway } from './pathways';
import { DIMENSIONS, HOLLAND_TYPES, rankedDimensions, type HollandType } from './riasec';

// Plain-words glosses for the why line (rebuild/ux.md §5.2), each a phrase from the area's description.
export const GLOSS: Record<HollandType, string> = {
  R: 'construir y reparar',
  I: 'investigar y analizar',
  A: 'crear y diseñar',
  S: 'acompañar y enseñar',
  E: 'proponer y liderar',
  C: 'organizar con precisión',
};

// Each answer is worth 0 to 4, three per area, so an area runs 0 to 12.
export const points = (v: number) => Math.round(v * 12);

export const dateEs = (iso: string) => new Intl.DateTimeFormat('es-SV', { dateStyle: 'long' }).format(new Date(iso));

// "A", "A y B", "A, B y C".
export const listEs = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);

// Ranked only when the answers show a preference; otherwise the fixed R, I, A, S, E, C order.
export const scoreOrder = (r: DiagnosisResult): HollandType[] => (r.status === 'differentiated' ? rankedDimensions(r.vector) : [...DIMENSIONS]);

export const whyLine = (dims: HollandType[]) =>
  dims.length ? `Coincide sobre todo en ${listEs(dims.map((d) => `${HOLLAND_TYPES[d].name} (${GLOSS[d]})`))}.` : '';

export interface RouteItem {
  pathway: Pathway;
  why: string;
  shared: HollandType[];
}

// Differentiated: the top three by similarity, the wildcard, then the rest in catalog order.
// Any other status: all eight in catalog order, with no why line and nothing sorted.
export function routeGroups(r: DiagnosisResult): { matched: RouteItem[]; rest: RouteItem[] } {
  const plain = (pathway: Pathway): RouteItem => ({ pathway, why: '', shared: [] });
  if (r.status !== 'differentiated') return { matched: [], rest: PATHWAYS.map(plain) };
  const byId = (id: string) => PATHWAYS.find((p) => p.id === id)!;
  const matched: RouteItem[] = r.topThree.map((id) => {
    const shared = r.matches.find((m) => m.pathwayId === id)?.sharedDimensions ?? [];
    return { pathway: byId(id), why: whyLine(shared), shared };
  });
  if (r.wildcardId && r.wildcardDimension)
    matched.push({
      pathway: byId(r.wildcardId),
      why: `Para ampliar: no está entre tus tres primeras rutas, pero se relaciona con ${HOLLAND_TYPES[r.wildcardDimension].name}, tu segunda área más alta.`,
      shared: [],
    });
  const shown = new Set(matched.map((m) => m.pathway.id));
  return { matched, rest: PATHWAYS.filter((p) => !shown.has(p.id)).map(plain) };
}
