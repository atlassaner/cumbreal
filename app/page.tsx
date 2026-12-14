import Image from 'next/image';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import HeroQuestion from '@/components/HeroQuestion';
import LabelSlip from '@/components/LabelSlip';
import ResultsLink from '@/components/ResultsLink';
import SummitBackdrop from '@/components/SummitBackdrop';
import { PATHWAYS } from '@/lib/pathways';
import s from './page.module.css';

const STRETCHES = [
  {
    pose: 'curioso',
    title: 'Explora tus intereses',
    text: '18 preguntas sobre actividades, una por pantalla. Al final ves tus seis áreas de interés.',
  },
  { pose: 'explorando', title: 'Prueba un proyecto pequeño', text: 'Cada ruta propone uno, con una idea de qué guardar como evidencia.' },
  {
    pose: 'leyendo',
    title: 'Anota lo que aprendes',
    text: 'Imprime tu hoja, escribe qué hiciste y qué descubriste, y llévala a tu orientador.',
  },
];

// The home's one line per route, trimmed to eight words or fewer (orchestrator decision 2, recorded in rebuild/ux.md §6.4).
const ROUTE_LINES: Record<string, string> = {
  software: 'Herramientas digitales para escuelas, negocios y tu comunidad.',
  health: 'Cuidado, prevención y educación en salud comunitaria.',
  design: 'Imagen y relato para marcas y causas locales.',
  energy: 'Sistemas eléctricos, automatización y uso eficiente de energía.',
  business: 'Convierte una idea de negocio en proyecto organizado.',
  agriculture: 'Cultivar, transformar alimentos y cuidar los recursos naturales.',
  tourism: 'Experiencias con la cultura y los paisajes salvadoreños.',
  logistics: 'Inventarios, información y rutas para que todo llegue.',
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

        <section className={s.section} aria-labelledby="recorrido">
          <div className="container">
            <h2 id="recorrido" className={s.h2}>
              Tu recorrido se construye haciendo.
            </h2>
            <ol className={s.trail}>
              {STRETCHES.map((st) => (
                <li key={st.pose} className={s.stop}>
                  <Image className={s.marker} src={`/brand/cumbi/${st.pose}.svg`} width={96} height={96} alt="" />
                  <h3 className={s.h3}>{st.title}</h3>
                  <p className={s.stopText}>{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className={`ridge-cut ${s.field}`}>
          <section className={s.section} aria-labelledby="rutas">
            <div className="container">
              <h2 id="rutas" className={s.h2}>
                Hay más de una forma de llegar.
              </h2>
              <p className={s.intro}>Ocho rutas para explorar. Al terminar, verás cuáles se parecen más a tus respuestas.</p>
              <ul className={s.routes}>
                {PATHWAYS.map((p) => (
                  <li key={p.id} className={s.route}>
                    <h3 className={s.h3}>{p.title}</h3>
                    <p>{ROUTE_LINES[p.id]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={`${s.section} ${s.whatSection}`} aria-labelledby="que-es">
            <div className={`container ${s.what}`}>
              <h2 id="que-es" className={`${s.h2} ${s.whatTitle}`}>
                Lo que es y lo que no es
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
              <div className={s.slip}>
                <LabelSlip />
              </div>
              <p className={s.label}>
                Siempre hay alguien con una etiqueta lista: «eres de números», «eres de letras». Aquí recibes un punto de partida, no una
                etiqueta. Tus intereses pueden cambiar, y puedes volver a responder cuando quieras.
              </p>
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
            <ul className={s.footLinks}>
              <li>
                <Link className="link" href="/explorar">
                  Ir a la exploración
                </Link>
              </li>
              <ResultsLink className="link" />
              <li>
                <a className="link" href="mailto:cumbreal.cc@gmail.com">
                  Escríbenos: cumbreal.cc@gmail.com
                </a>
              </li>
            </ul>
            <p className={s.small}>Cumbreal es un prototipo para estudiantes de El Salvador.</p>
          </div>
        </div>
        <SummitBackdrop />
      </footer>
    </>
  );
}
