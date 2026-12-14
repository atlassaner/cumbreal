import Image from 'next/image';
import SiteHeader from '@/components/SiteHeader';
import HeroQuestion from '@/components/HeroQuestion';
import s from './page.module.css';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={`container ${s.grid}`}>
            <h1 id="hero-title" className={s.title}>
              Antes de la cumbre, prueba el camino.
            </h1>
            <p className={s.lede}>Responde 18 preguntas y elige un proyecto pequeño para empezar.</p>
            <Image className={s.cumbi} src="/brand/cumbi/curioso.svg" width={240} height={240} alt="Cumbi curioso, con un signo de pregunta" loading="eager" />
            <div className={s.sheet}>
              <HeroQuestion />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- two pre-sized WebPs in a srcset; images are unoptimized in this project. */}
          <img
            className={s.ridge}
            src="/brand/landscapes/cumbreal-ridge-1600.webp"
            srcSet="/brand/landscapes/cumbreal-ridge-800.webp 800w, /brand/landscapes/cumbreal-ridge-1600.webp 1600w"
            sizes="100vw"
            width={1600}
            height={232}
            alt=""
          />
        </section>
      </main>
    </>
  );
}
