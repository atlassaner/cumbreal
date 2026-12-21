'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import s from './SummitBackdrop.module.css';

// A failed chunk renders nothing, so the paper summit stays (the CSS hides it only once .topo exists).
const Topography = dynamic(
  () => import('./Topography').catch(() => ({ default: () => null }) as unknown as typeof import('./Topography')),
  { ssr: false },
);

// Adaptive quality: after a 1 s warm-up (shader compile, the fade-in), 2 s of frames while the footer is on screen and
// the tab visible. A median gap over 25 ms (about 40 fps or less) freezes the scene on its current frame, through the
// same path as the pause button, and the freeze holds for the rest of the session. Never measured under reduced motion.
const SLOW_KEY = 'cumbreal_topo_still';
const WARMUP_MS = 1000;
const SAMPLE_MS = 2000;
const CHOPPY_MS = 25;

// The footer's paper-cut summit, and the Topography trial in the same spot. The summit image is the base:
// it shows without JavaScript, without WebGL2, and until the footer nears the viewport.
export default function SummitBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<null | { color: string; fine: boolean; still: boolean; slow: boolean }>(null);
  const [paused, setPaused] = useState(false);
  // The visitor's own pause or resume ends the measurement: their choice wins.
  const chose = useRef(false);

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
        let slow = false;
        try {
          slow = sessionStorage.getItem(SLOW_KEY) === '1';
        } catch {}
        setPaused(slow);
        setLive({
          color: getComputedStyle(document.documentElement).getPropertyValue('--webgl-accent').trim(),
          fine: matchMedia('(pointer: fine)').matches,
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          slow,
        });
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live || live.still || live.slow) return;
    let raf = 0;
    let seen = false;
    let last = 0;
    let warm = 0;
    let total = 0;
    const gaps: number[] = [];
    // A hidden tab or an off-screen footer pauses rAF; the gap across that pause must not count as a slow frame.
    const forget = () => (last = 0);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      forget();
      if (seen && !raf) raf = requestAnimationFrame(tick);
    });
    const stop = () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', forget);
    };
    function tick(now: number) {
      raf = 0;
      if (chose.current) return stop();
      if (!seen) return; // the observer restarts the loop when the footer is back
      if (last) {
        const gap = now - last;
        if (warm < WARMUP_MS) warm += gap;
        else {
          gaps.push(gap);
          total += gap;
        }
      }
      last = now;
      if (total < SAMPLE_MS) {
        raf = requestAnimationFrame(tick);
        return;
      }
      stop();
      gaps.sort((a, b) => a - b);
      if (gaps[gaps.length >> 1] > CHOPPY_MS) {
        setPaused(true);
        try {
          sessionStorage.setItem(SLOW_KEY, '1');
        } catch {}
      }
    }
    io.observe(ref.current!);
    document.addEventListener('visibilitychange', forget);
    return stop;
  }, [live]);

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
        <button type="button" className={`btn-quiet ${s.pause}`} onClick={() => {
            chose.current = true;
            setPaused((p) => !p);
          }}>
          {paused ? 'Reanudar animación' : 'Pausar animación'}
        </button>
      )}
    </div>
  );
}
