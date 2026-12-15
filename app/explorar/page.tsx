import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import Explorer from '@/components/Explorer';
import { og } from '@/lib/meta';
import s from './page.module.css';

const title = 'Exploración de intereses | Cumbreal';
const description = 'Responde 18 preguntas sobre actividades, una por pantalla. Tus respuestas se guardan solo en este dispositivo.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/explorar' }, openGraph: og(title, description, '/explorar') };

// Static on purpose: the page never reads searchParams; the client reads ?q1 once on mount (rebuild/ux.md §1.2).
export default function ExplorarPage() {
  return (
    <>
      <SiteHeader explore={false} />
      <main id="contenido" className={`container ${s.main}`}>
        <Explorer />
        <noscript>
          <div className={s.noscript}>
            <h1 className={s.title}>Activa JavaScript para seguir</h1>
            <p>
              La exploración usa JavaScript para mostrar una pregunta a la vez y guardar tus respuestas en este dispositivo. Si respondiste la primera pregunta, todavía no quedó guardada. Actívalo en la configuración de tu navegador y recarga la página.
            </p>
            <Link className={`link ${s.tall}`} href="/">
              Volver al inicio
            </Link>
          </div>
        </noscript>
      </main>
    </>
  );
}
