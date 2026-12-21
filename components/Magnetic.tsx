'use client';

import type { PointerEvent, ReactNode } from 'react';
import s from './Magnetic.module.css';

// A mouse near the child pulls it a few pixels toward the pointer; it settles back on leave. Touch and pen are ignored,
// and reduced motion turns the pull off in CSS. The field is measured, not the moving child, so the pull never feeds back.
export default function Magnetic({ children }: { children: ReactNode }) {
  function pull(e: PointerEvent<HTMLSpanElement>) {
    if (e.pointerType !== 'mouse') return;
    const field = e.currentTarget;
    const r = field.getBoundingClientRect();
    field.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 14}px`);
    field.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
  }
  function release(e: PointerEvent<HTMLSpanElement>) {
    e.currentTarget.style.removeProperty('--mx');
    e.currentTarget.style.removeProperty('--my');
  }
  return (
    <span className={s.field} onPointerMove={pull} onPointerLeave={release}>
      {children}
    </span>
  );
}
