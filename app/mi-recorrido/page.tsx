import type { Metadata } from 'next';
import Link from 'next/link';
import Journal from '@/components/Journal';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { og } from '@/lib/meta';
import s from './page.module.css';

const title = 'Mi recorrido | Cumbreal';
const description = 'Anota qué hiciste en tu proyecto y qué aprendiste. Tus registros se guardan solo en este dispositivo.';
// Personal and empty to a crawler.
export const metadata: Metadata = { title, description, robots: { index: false }, alternates: { canonical: '/mi-recorrido' }, openGraph: og(title, description, '/mi-recorrido') };

export default function RecorridoPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className={`container ${s.main}`}>
        <Journal />
        <noscript>
          <div className={s.noscript}>
            <h1 className={s.title}>Activa JavaScript para ver tu recorrido</h1>
            <p>Tus registros se guardan en este navegador y se leen con JavaScript. Actívalo en la configuración y recarga la página.</p>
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
