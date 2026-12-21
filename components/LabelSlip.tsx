'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import s from './LabelSlip.module.css';

// A chunk that fails to download (a dropped connection) leaves the static slip in place instead of Next's error screen.
const PaperCrumple = dynamic(
  () => import('./PaperCrumple').catch(() => ({ default: () => null }) as unknown as typeof import('./PaperCrumple')),
  { ssr: false },
);

const SRC = '/brand/etiqueta.png';
const ALT =
  'Hoja impresa que dice: «Resultado. Eres de números. Tu carrera ya está decidida. Sin cambios ni devoluciones.» Es una etiqueta de broma: Cumbreal te da un punto de partida, no una etiqueta.';
const W = 280;
const H = 360;

// The slip is a static image first (and without JavaScript, WebGL or a mouse), and it stays under the canvas until
// PaperCrumple reports data-status="ready". `three` loads only when the section nears the viewport on a fine pointer
// that can hold: on touch the hit area would trap page scrolling.
export default function LabelSlip() {
  const ref = useRef<HTMLDivElement>(null);
  const [paper, setPaper] = useState('');
  const [state, setState] = useState<'static' | 'live' | 'error'>('static');

  useEffect(() => {
    const el = ref.current!;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setPaper(getComputedStyle(document.documentElement).getPropertyValue('--webgl-paper').trim());
        setState('live');
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const live = state === 'live';
  return (
    <figure className={s.slip}>
      <div ref={ref} className={s.stage}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 2x texture, also the WebGL fallback; images are unoptimized in this project. */}
        <img className={s.still} src={SRC} alt={ALT} width={W} height={H} loading="lazy" decoding="async" />
        {live && (
          <PaperCrumple
            src={SRC}
            alt={ALT}
            hitLabel="Etiqueta de papel. Mantén presionada la barra espaciadora o Enter para arrugarla; Escape la alisa."
            width={W}
            height={H}
            sceneHeight={420}
            rotation={-3}
            releaseBehavior="creased"
            paperColor={paper}
            shadowOpacity={0.06}
            detail={32}
            onError={() => setState('error')}
            // TypeScript reads the .jsx props without defaults as required.
            onStateChange={undefined}
            style={undefined}
          />
        )}
      </div>
      {/* Shown by CSS only once PaperCrumple reports data-status="ready", that is, after WebGL has loaded. */}
      {live && <figcaption className={s.hint}>Mantén presionada la hoja para arrugarla.</figcaption>}
    </figure>
  );
}
