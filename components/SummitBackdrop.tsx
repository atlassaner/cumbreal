'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import s from './SummitBackdrop.module.css';

// A failed chunk renders nothing, so the paper summit stays (the CSS hides it only once .topo exists).
const Topography = dynamic(
  () => import('./Topography').catch(() => ({ default: () => null }) as unknown as typeof import('./Topography')),
  { ssr: false },
);

// The footer's paper-cut summit, and the Topography trial in the same spot. The summit image is the base:
// it shows without JavaScript, without WebGL2, and until the footer nears the viewport.
export default function SummitBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<null | { color: string; fine: boolean; still: boolean }>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return;
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        setLive({
          color: getComputedStyle(document.documentElement).getPropertyValue('--webgl-accent').trim(),
          fine: matchMedia('(pointer: fine)').matches,
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={s.backdrop} data-live={live ? '' : undefined}>
      <picture>
        <source media="(max-width: 40rem)" srcSet="/brand/landscapes/cumbreal-summit-mobile.webp" width={960} height={536} />
        <img className={s.summit} src="/brand/landscapes/cumbreal-summit.webp" width={1600} height={893} alt="" loading="lazy" />
      </picture>
      {live && (
        <Topography
          className={s.topo}
          lightMode
          color={live.color}
          glow={0}
          depthOfField={0}
          fog={0.15}
          intro={false}
          mouseInteraction={live.fine && !paused}
          speed={paused ? 0 : 0.25}
          morph={paused ? 0 : 0.2}
          opacity={0.7}
          // TypeScript reads the .jsx props without defaults as required.
          style={undefined}
          dpr={undefined}
        />
      )}
      {/* WCAG 2.2.2: a loop over five seconds can be paused. Under reduced motion the scene already holds still. */}
      {live && !live.still && (
        <button type="button" className={`btn-quiet ${s.pause}`} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Reanudar animación' : 'Pausar animación'}
        </button>
      )}
    </div>
  );
}
