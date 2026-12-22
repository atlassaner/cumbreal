import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FooterLinks } from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import HeroQuestion from '@/components/HeroQuestion';
import LabelSlip from '@/components/LabelSlip';
import Magnetic from '@/components/Magnetic';
import ResultsLink from '@/components/ResultsLink';
import SummitBackdrop from '@/components/SummitBackdrop';
import { PATHWAYS, routeHref } from '@/lib/pathways';
import s from './page.module.css';

// The title, description and Open Graph come from the layout; a canonical there would also land on the 404.
export const metadata: Metadata = { alternates: { canonical: '/' } };

// The three stops under "18 preguntas, un proyecto, una hoja." (rebuild/ux.md §6.3), trimmed so no screen passes about 80 words.
const STRETCHES = [
  { pose: 'curioso', title: 'Explora tus intereses', text: 'Una pregunta por pantalla. Al final ves tus seis áreas.' },
  { pose: 'explorando', title: 'Prueba un proyecto pequeño', text: 'Cada ruta propone uno y qué guardar como evidencia.' },
  { pose: 'leyendo', title: 'Lleva tu hoja a tu orientador', text: 'Imprímela y anota qué hiciste y qué descubriste.' },
];

// The home's one line per route: eight words or fewer, about 80 words for the list (orchestrator decision 2, recorded in rebuild/ux.md §6.4).
const ROUTE_LINES: Record<string, string> = {
  software: 'Herramientas digitales para tu comunidad.',
  health: 'Cuidado y prevención en tu comunidad.',
  design: 'Imagen y relato para causas locales.',
  energy: 'Electricidad, automatización y energía eficiente.',
  business: 'Ideas de negocio convertidas en proyectos.',
  agriculture: 'Cultivos, alimentos y recursos naturales.',
  tourism: 'Cultura y paisajes de El Salvador.',
  logistics: 'Inventarios, rutas y envíos que llegan.',
};

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={`container ${s.grid}`}>
            <h1 id="hero-title" className={s.title}>
              Antes de la cumbre, prueba el camino.
            </h1>
            <p className={s.lede}>Responde 18 preguntas y elige un proyecto pequeño para empezar.</p>
            <Image
              className={s.cumbi}
              src="/brand/cumbi/curioso.svg"
              width={240}
              height={240}
              alt="Cumbi curioso, con un signo de pregunta"
              loading="eager"
            />
            <div className={s.sheet}>
              <HeroQuestion />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- two pre-sized WebPs in a srcset; images are unoptimized in this project. */}
          <img
            className={s.ridge}
            src="/brand/landscapes/cumbreal-ridge-1600.webp"
            srcSet="/brand/landscapes/cumbreal-ridge-800.webp 800w, /brand/landscapes/cumbreal-ridge-1600.webp 1600w"
            sizes="100vw"
            width={1600}
            height={232}
            alt=""
          />
        </section>

        <section className={`${s.section} ${s.recorrido}`} aria-labelledby="recorrido">
          <div className="container">
            <h2 id="recorrido" className={s.h2}>
              18 preguntas, un proyecto, una hoja.
            </h2>
            {/* The climb: each stop stands a step higher on the same field paper the routes are printed on. */}
            <ol className={s.climb}>
              {STRETCHES.map((st) => (
                <li key={st.pose} className={s.stop}>
                  <Image className={s.marker} src={`/brand/cumbi/${st.pose}.svg`} width={120} height={120} alt="" />
                  <div className={s.ledge}>
                    <h3 className={s.h3}>{st.title}</h3>
                    <p className={s.stopText}>{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className={`ridge-cut ${s.field}`}>
          <section className={s.section} aria-labelledby="rutas">
            {/* The intro line is the cut rebuild/ux.md §6.4 names, made to keep this screen under the 95-word budget. */}
            <div className={`container ${s.routesGrid}`}>
              <h2 id="rutas" className={s.h2}>
                Ocho rutas para probar en pequeño.
              </h2>
              <ul className={s.routes}>
                {PATHWAYS.map((p) => (
                  <li key={p.id} className={s.route}>
                    <h3 className={s.h3}>
                      <Link href={routeHref(p.id)}>{p.title}</Link>
                    </h3>
                    <p>{ROUTE_LINES[p.id]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={s.section} aria-labelledby="que-es">
            <div className={`container ${s.what}`}>
              <h2 id="que-es" className={`${s.h2} ${s.whatTitle}`}>
                Lo que es y lo que no es.
              </h2>
              <div className={s.es}>
                <h3 className={s.h3}>Es</h3>
                <ul className={s.plain}>
                  <li>Una exploración de intereses con 18 preguntas.</li>
                  <li>Un punto de partida para hablar con tu orientador.</li>
                  <li>Gratis y sin cuenta.</li>
                </ul>
              </div>
              <div className={s.noes}>
                <h3 className={s.h3}>No es</h3>
                <ul className={s.plain}>
                  <li>Un diagnóstico ni una prueba validada.</li>
                  <li>Una medida de tu capacidad ni de tus notas.</li>
                  <li>Una promesa de empleo.</li>
                </ul>
              </div>
              {/* Before the slip in source order, so on a phone the answer frames the joke label instead of following it. */}
              <p className={s.label}>
                Aquí no hay etiquetas: tus intereses pueden cambiar.
              </p>
              <div className={s.slip}>
                <LabelSlip />
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className={s.summit} aria-labelledby="cumbre">
        <div className={`container ${s.summitText}`}>
          <div className={s.plate}>
            <h2 id="cumbre" className={s.h2}>
              Empieza por una pregunta.
            </h2>
            <p className={s.close}>
              <Magnetic>
                <Link className="btn" href="/explorar">
                  Ir a la exploración
                </Link>
              </Magnetic>
              <ResultsLink className={`link ${s.tall}`} />
            </p>
            <FooterLinks />
            <p>
              <a className={`link ${s.tall}`} href="mailto:cumbreal.cc@gmail.com">
                Escríbenos: cumbreal.cc@gmail.com
              </a>
            </p>
            <p className={s.small}>Cumbreal es un prototipo para estudiantes de El Salvador.</p>
          </div>
        </div>
        {/* The paper-cut summit, with the Topography contour scene over it once WebGL2 is ready near the footer. */}
        <SummitBackdrop />
      </footer>
    </>
  );
}
