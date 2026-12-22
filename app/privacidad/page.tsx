import type { Metadata } from 'next';
import EraseData from '@/components/EraseData';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { og } from '@/lib/meta';
import s from './page.module.css';

const title = 'Privacidad | Cumbreal';
const description = 'Qué guarda Cumbreal en tu navegador, qué sale de tu dispositivo y cómo borrarlo.';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/privacidad' },
  openGraph: og(title, description, '/privacidad'),
};

// One row per key in lib/storage.ts, plus the footer animation's session flag (components/SummitBackdrop.tsx).
const STORED = [
  ['Tus respuestas', 'Para que sigas donde quedaste. Al terminar pasan a tu resultado.'],
  ['Tu resultado y tu proyecto', 'Hasta que termines otra exploración o los borres.'],
  ['Tu recorrido', 'Los registros que escribes, solo como texto.'],
  ['Un ajuste de animación', 'Si el mapa del inicio va lento, se queda quieto hasta que cierres la pestaña.'],
];
const SENT = [
  ['Tu visita', 'Vercel publica el sitio y recibe datos técnicos, como tu dirección IP.'],
  ['A veces, tu primera respuesta', 'Sin JavaScript, o antes de que cargue la página, viaja en la dirección web.'],
  ['El correo que decidas enviarnos', 'Se abre un borrador. Nada se envía hasta que tú lo hagas.'],
  ['Los enlaces que abras', 'Cada sitio tiene sus propias reglas. No les pasamos tus respuestas.'],
];

const rows = (list: string[][]) => (
  <dl className={s.list}>
    {list.map(([k, v]) => (
      <div key={k}>
        <dt>{k}</dt>
        <dd>{v}</dd>
      </div>
    ))}
  </dl>
);

export default function PrivacidadPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className={`container ${s.main}`}>
        <section className={s.hero} aria-labelledby="privacidad">
          <div className={s.head}>
            <h1 id="privacidad" className={s.title}>
              Tus respuestas se guardan en tu navegador.
            </h1>
            <p className={s.lede}>Cumbreal no tiene cuentas, base de datos, cookies ni analítica.</p>
          </div>

          <div className={`sheet ${s.erase}`} role="group" aria-labelledby="borrar">
            <h2 id="borrar" className={s.h3}>Borra tus datos cuando quieras</h2>
            <p>Cualquiera que use este navegador puede verlos. Si compartes el dispositivo, bórralos al terminar.</p>
            <div className="js-only">
              <EraseData />
            </div>
            <p className="no-js-only">Sin JavaScript, bórralos desde la configuración de tu navegador, en los datos del sitio.</p>
          </div>
        </section>

        <section className={s.section} aria-labelledby="guarda">
          <h2 id="guarda" className={s.h2}>
            Qué se guarda aquí.
          </h2>
          {rows(STORED)}
        </section>

        <section className={s.section} aria-labelledby="sale">
          <h2 id="sale" className={s.h2}>
            Qué sale de tu dispositivo.
          </h2>
          {rows(SENT)}
        </section>

        <p className={s.limit}>
          Cumbreal es un prototipo. Esta página no sustituye la política de privacidad de un servicio en producción.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
