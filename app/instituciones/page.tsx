import type { Metadata } from 'next';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { og } from '@/lib/meta';
import s from './page.module.css';

const title = 'Para instituciones: piloto de cuatro semanas | Cumbreal';
const description =
  'Propuesta de piloto de Cumbreal para centros educativos y programas de becas de El Salvador: cuatro semanas, hasta 100 estudiantes, $250.';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/instituciones' },
  openGraph: og(title, description, '/instituciones'),
};

const MAIL =
  'mailto:cumbreal.cc@gmail.com?subject=' +
  encodeURIComponent('Conversación sobre un piloto de Cumbreal') +
  '&body=' +
  encodeURIComponent(
    'Hola, equipo de Cumbreal.\n\nInstitución o programa:\nPersona de contacto:\nCantidad y etapa educativa de estudiantes:\nCómo acompañamos la orientación actualmente:\nDisponibilidad para conversar:\n\nMe interesa conocer el alcance y las condiciones propuestas del piloto.',
  );

// Every price is a proposal, not an active offer.
const TERMS = [
  ['Duración', 'Cuatro semanas'],
  ['Cobertura', 'Hasta 100 estudiantes'],
  ['Precio propuesto', '$250, sin renovación automática'],
  ['Si después quieres seguir', 'Plan propuesto de $500 al mes por hasta 100 estudiantes'],
  ['Para cada estudiante', 'Gratis'],
];

export default function InstitucionesPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        <section className={`container ${s.hero}`} aria-labelledby="piloto">
          <div className={s.head}>
            <h1 id="piloto" className={s.title}>
              Prueba Cumbreal cuatro semanas con tu grupo.
            </h1>
            <p className={s.lede}>Cada estudiante puede llevar esta hoja a orientación.</p>
            <a className="btn" href={MAIL}>
              Preparar un correo
            </a>
          </div>
          <figure className={s.hoja}>
            {/* eslint-disable-next-line @next/next/no-img-element -- one pre-sized WebP; images are unoptimized in this project. */}
            <img
              src="/brand/hoja-ejemplo.webp"
              width={880}
              height={976}
              fetchPriority="high"
              alt="Hoja impresa con seis áreas de interés de 0 a 12 puntos, tres rutas, el proyecto elegido y líneas para anotar."
            />
            <figcaption>
              Hoja de ejemplo, con respuestas de prueba.{' '}
              <a className="link" href="/brand/hoja-ejemplo.webp">
                Ver en grande
              </a>
            </figcaption>
          </figure>
        </section>

        <section className={`container ${s.terms}`} aria-labelledby="condiciones">
          <div>
            <h2 id="condiciones" className={s.h2}>
              Lo que proponemos.
            </h2>
            <p className={s.aside}>Todo se acuerda por escrito antes de empezar. En este sitio no se contrata ni se paga nada.</p>
          </div>
          <dl className={s.list}>
            {TERMS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`ridge-cut ${s.state}`} aria-labelledby="estado">
          <div className={`container ${s.split}`}>
            <h2 id="estado" className={s.h2}>
              Lo que ya funciona y lo que falta.
            </h2>
            <div>
              <h3 className={s.h3}>Ya funciona</h3>
              <ul>
                <li>18 preguntas y sus resultados.</li>
                <li>Ocho rutas con fuentes de El Salvador.</li>
                <li>Un proyecto por ruta y un registro de avances.</li>
                <li>La hoja para imprimir.</li>
              </ul>
            </div>
            <div>
              <h3 className={s.h3}>Todavía no existe</h3>
              <ul>
                <li>Un panel para la institución.</li>
                <li>Reportes por grupo.</li>
                <li>Revisión de evidencias.</li>
                <li>Bolsa de trabajo.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={`container ${s.method}`} aria-labelledby="metodo">
          <h2 id="metodo" className={s.h2}>
            Una exploración, sin validación psicométrica.
          </h2>
          <div className={s.prose}>
            <p>Son 18 actividades, tres por área RIASEC. Cada área suma de 0 a 12 puntos.</p>
            <p>Los comparamos por similitud coseno con ocho perfiles editoriales nuestros.</p>
            <p>
              No mide capacidad ni reemplaza a un orientador. Otra referencia:{' '}
              <a className="link" href="https://onetinterestprofiler.org/es/">
                Perfil de intereses O*NET en español
              </a>
              .
            </p>
          </div>
        </section>

        <section className={s.close} aria-labelledby="correo">
          <div className={`container ${s.contact}`}>
            <h2 id="correo" className={s.h2}>
              Escríbenos. No incluyas datos de estudiantes.
            </h2>
            <div className={s.prose}>
              <p className={s.lede}>Se abre un borrador y tú decides si lo envías.</p>
              <a className="btn" href={MAIL}>
                Preparar un correo
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
