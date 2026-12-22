import type { Metadata } from 'next';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import Results from '@/components/Results';
import { og } from '@/lib/meta';
import s from './page.module.css';

const title = 'Tus resultados | Cumbreal';
const description = 'Tus seis áreas de interés, las rutas que más se parecen a tus respuestas y un proyecto para empezar.';
// Personal and empty to a crawler.
export const metadata: Metadata = { title, description, robots: { index: false }, alternates: { canonical: '/resultados' }, openGraph: og(title, description, '/resultados') };

export default function ResultadosPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className={`container ${s.main}`}>
        <Results />
        <noscript>
          <div className={s.noscript}>
            <h1 className={s.title}>Activa JavaScript para ver tus resultados</h1>
            <p>Tus resultados están guardados en este navegador y se leen con JavaScript. Actívalo en la configuración y recarga la página.</p>
            <Link className={`link ${s.tall}`} href="/">
              Volver al inicio
            </Link>
          </div>
        </noscript>
      </main>
      <SiteFooter />
    </>
  );
}
