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
            <div className={s.head}>
              <h1 id="hero-title" className={s.title}>
                Prueba antes de elegir.
              </h1>
              <p className={s.lede}>Responde 18 preguntas y elige un proyecto pequeño para empezar.</p>
              <Image className={s.cumbi} src="/brand/cumbi/curioso.svg" width={240} height={240} alt="Cumbi curioso, con un signo de pregunta" loading="eager" />
            </div>
            <div className={s.sheet}>
              <HeroQuestion />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
