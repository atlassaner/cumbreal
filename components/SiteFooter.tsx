import Link from 'next/link';
import s from './SiteFooter.module.css';

const LINKS = [
  ['/mi-recorrido', 'Mi recorrido'],
  ['/#rutas', 'Las ocho rutas'],
  ['/instituciones', 'Para instituciones'],
  ['/privacidad', 'Privacidad'],
];

// The home sets the same links on its summit label.
export function FooterLinks() {
  return (
    <nav aria-label="Más de Cumbreal">
      <ul className={s.links}>
        {LINKS.map(([href, label]) => (
          <li key={href}>
            <Link className={`link ${s.tall}`} href={href}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function SiteFooter() {
  return (
    <footer className={`container ${s.footer}`}>
      <FooterLinks />
      <p>
        <a className={`link ${s.tall}`} href="mailto:cumbreal.cc@gmail.com">
          Escríbenos: cumbreal.cc@gmail.com
        </a>
      </p>
      <p className={s.small}>Cumbreal es un prototipo para estudiantes de El Salvador.</p>
    </footer>
  );
}
