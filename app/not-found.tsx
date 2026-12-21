import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import s from './not-found.module.css';

export const metadata: Metadata = { title: 'Página no encontrada | Cumbreal', robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className={`container ${s.main}`}>
        <Image className={s.cumbi} src="/brand/cumbi/explorando.svg" width={120} height={120} alt="Cumbi explorando, dando un paso" />
        <h1 className={s.title}>No encontramos esta página.</h1>
        <p className={s.text}>Puede que el enlace tenga un error o que la página ya no exista.</p>
        <Link className="btn" href="/">
          Volver al inicio
        </Link>
      </main>
    </>
  );
}
