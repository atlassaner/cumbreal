import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { og } from '@/lib/meta';
import { OCCUPATIONAL_CONTEXT, OCCUPATIONS_REVIEWED_AT } from '@/lib/occupations';
import { CATALOG_REVIEWED_AT, PATHWAYS, routeBySlug, routeHref, ROUTE_SLUGS } from '@/lib/pathways';
import { dateEs } from '@/lib/results';
import s from './page.module.css';

type Props = { params: Promise<{ ruta: string }> };

// Eight static pages; any other slug is the 404.
export const dynamicParams = false;
export const generateStaticParams = () => PATHWAYS.map((p) => ({ ruta: ROUTE_SLUGS[p.id] }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = routeBySlug((await params).ruta)!;
  const title = `${p.title} | Cumbreal`;
  return {
    title,
    description: p.description,
    alternates: { canonical: routeHref(p.id) },
    openGraph: og(title, p.description, routeHref(p.id)),
  };
}

const LEVELS = { BTV: 'Bachillerato técnico vocacional', Técnico: 'Carrera técnica', Universidad: 'Universidad' };
// The review dates are plain days; noon keeps them on the same day in El Salvador.
const day = (d: string) => dateEs(`${d}T12:00:00-06:00`);

export default async function RutaPage({ params }: Props) {
  const p = routeBySlug((await params).ruta)!;
  const work = OCCUPATIONAL_CONTEXT[p.id]!;
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        <section className={`container ${s.hero}`} aria-labelledby="ruta">
          <div className={s.head}>
            <h1 id="ruta" className={s.title}>
              {p.title}
            </h1>
            <p className={s.lede}>{p.description}</p>
          </div>
          <Image
            className={s.cumbi}
            src="/brand/cumbi/explorando.svg"
            width={200}
            height={200}
            alt="Cumbi explorando, dando un paso"
            loading="eager"
          />
          {/* The route's own first project is the page's largest thing: something to try before deciding. */}
          <div className={`sheet ${s.project}`} role="group" aria-labelledby="proyecto">
            <h2 id="proyecto" className={s.task}>
              {p.starterProject}
            </h2>
            <Link className={`btn ${s.start}`} href={`/mi-recorrido?ruta=${ROUTE_SLUGS[p.id]}`}>
              Empezar este proyecto
            </Link>
            <div className={s.notes}>
              <h3>Guarda como evidencia</h3>
              <p>{p.evidence}</p>
              <h3>Qué practicas</h3>
              <ul>
                {p.skills.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={`container ${s.study}`} aria-labelledby="estudios">
          <h2 id="estudios" className={s.h2}>
            Tres formas de estudiar esta ruta.
          </h2>
          <ul className={s.levels}>
            {p.educationalOptions.map((o) => (
              <li key={o.level}>
                <h3 className={s.h3}>{LEVELS[o.level]}</h3>
                <div>
                  <p>
                    <strong>{o.program}</strong>
                  </p>
                  <p>
                    <a className="link" href={o.sourceUrl}>
                      {o.institution}
                    </a>
                  </p>
                  {o.note && <p className={s.muted}>{o.note}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className={s.aside}>Revisado el {day(CATALOG_REVIEWED_AT)}. Confirma la oferta con cada institución.</p>
        </section>

        <section className={`ridge-cut ${s.work}`} aria-labelledby="trabajos">
          <div className="container">
            <h2 id="trabajos" className={s.h2}>
              Tres trabajos para investigar.
            </h2>
            <ul className={s.jobs}>
              {work.occupations.map((o) => (
                <li key={o.title}>
                  <h3 className={s.h3}>{o.title}</h3>
                  <p>{o.preparation}</p>
                </li>
              ))}
            </ul>
            <div className={s.limits}>
              {work.independentPath && (
                <div>
                  <h3 className={s.h3}>Por tu cuenta</h3>
                  <p>{work.independentPath}</p>
                </div>
              )}
              <div>
                <h3 className={s.h3}>De dónde salen</h3>
                <p>
                  Son ejemplos, no vacantes. Fuente:{' '}
                  <a className="link" href={work.sourceUrl}>
                    {work.sourceLabel}
                  </a>
                  , consultada el {day(OCCUPATIONS_REVIEWED_AT)}.
                </p>
                {work.sourceNote && <p>{work.sourceNote}</p>}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
