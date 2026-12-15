import Image from 'next/image';
import Link from 'next/link';
import s from './SiteHeader.module.css';

// The explore link hides on /explorar, where the visitor already is.
export default function SiteHeader({ explore = true }: { explore?: boolean }) {
  return (
    <header className={s.header}>
      <div className={`container ${s.bar}`}>
        <Link className={s.logo} href="/" prefetch={false} aria-label="Cumbreal, inicio">
          <Image src="/brand/cumbreal-logo-64.webp" width={180} height={32} alt="Cumbreal" loading="eager" />
        </Link>
        {explore && (
          <Link className={s.nav} href="/explorar">
            Explorar intereses
          </Link>
        )}
      </div>
    </header>
  );
}
