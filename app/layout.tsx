import './globals.css';
import type { Metadata } from 'next';
import { Besley, Figtree } from 'next/font/google';
import { og } from '@/lib/meta';

const besley = Besley({ subsets: ['latin'], weight: '500', variable: '--font-besley', display: 'swap' });
const figtree = Figtree({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-figtree', display: 'swap' });

const description =
  'Responde 18 preguntas sobre actividades, mira qué rutas se parecen a tus intereses y elige un proyecto pequeño para empezar. Gratis y sin cuenta.';

export const metadata: Metadata = {
  metadataBase: new URL('https://cumbreal.vercel.app'),
  title: 'Cumbreal: antes de la cumbre, prueba el camino',
  description,
  openGraph: og('Cumbreal: antes de la cumbre, prueba el camino', description, '/'),
  twitter: { card: 'summary_large_image' },
};

// Until HeroQuestion hydrates (it sets data-ready), a tap on a hero option sends question 1 as a real GET (?q1=n),
// so a slow load never swallows the first answer. Only a pointer pick submits; arrow keys just check (WCAG 3.2.2).
const BOOT = `document.documentElement.classList.add('js');
var tap = null;
addEventListener('pointerdown', function (e) { tap = e.target; }, true);
addEventListener('keydown', function () { tap = null; }, true);
addEventListener('change', function (e) {
  var f = document.getElementById('pregunta-1');
  if (f && !f.hasAttribute('data-ready') && tap && f.contains(tap) && f.contains(e.target)) f.submit();
}, true);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${besley.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JavaScript as on before first paint, so loading lines never show beside <noscript>. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a className="skip" href="#contenido">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
