import './globals.css';
import type { Metadata } from 'next';
import { Besley, Figtree } from 'next/font/google';

const besley = Besley({ subsets: ['latin'], weight: '500', variable: '--font-besley', display: 'swap' });
const figtree = Figtree({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-figtree', display: 'swap' });

const description =
  'Responde 18 preguntas sobre actividades, mira qué rutas se parecen a tus intereses y elige un proyecto pequeño para empezar. Gratis y sin cuenta.';

export const metadata: Metadata = {
  metadataBase: new URL('https://cumbreal.vercel.app'),
  title: 'Cumbreal: antes de la cumbre, prueba el camino',
  description,
  openGraph: {
    type: 'website',
    locale: 'es_SV',
    siteName: 'Cumbreal',
    title: 'Cumbreal: antes de la cumbre, prueba el camino',
    description,
    images: [{ url: '/brand/landscapes/cumbreal-summit.webp', width: 1600, height: 893, alt: 'Montañas de papel recortado con un sendero hacia la cumbre' }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${besley.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JavaScript as on before first paint, so loading lines never show beside <noscript>. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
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
