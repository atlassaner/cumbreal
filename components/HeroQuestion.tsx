'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { QUESTIONS } from '@/lib/diagnosis';
import { answeredCount, readDraft, readResult, removeDraft, saveDraft, TOTAL, withQ1 } from '@/lib/draft';
import Likert from './Likert';
import s from './HeroQuestion.module.css';

type Slot = 'first' | 'resumed' | 'results' | 'confirm' | 'cleared';

// Question 1 as a real GET form: it submits to /explorar?q1=n with no JavaScript, and after hydration
// keeps the answer out of the URL by writing the draft and navigating client-side.
export default function HeroQuestion() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  // Arrow keys also fire click on a radio, so only a pointer pick submits (WCAG 3.2.2).
  const viaPointer = useRef(false);
  // A pointer pick waits 0.3 s on screen before the form goes, so the student sees what they chose.
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(pending.current), []);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<'trigger' | 'keep' | 'radio' | null>(null);
  const [slot, setSlot] = useState<Slot>('first');
  const [k, setK] = useState(0);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const form = formRef.current!;
    form.noValidate = true;
    form.setAttribute('data-ready', ''); // hands taps over from the pre-hydration GET in app/layout.tsx
    const { draft } = readDraft();
    const count = draft ? answeredCount(draft.answers) : 0;
    if (draft && count > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser; reading it during render would mismatch the server HTML.
      setK(count);
      setSlot('resumed');
      const own = form.querySelector<HTMLInputElement>(`#h-q1-${draft.answers.Q1}`);
      if (own && !form.querySelector('input:checked')) own.checked = true;
    } else if (readResult().result) setSlot('results');
  }, []);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === 'trigger') triggerRef.current?.focus();
    if (target === 'keep') keepRef.current?.focus();
    if (target === 'radio') formRef.current?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
  }, [slot]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('q1');
    if (!value) {
      setError(true);
      e.currentTarget.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
      return;
    }
    const { answers, step } = withQ1(readDraft().draft, Number(value));
    saveDraft(answers, step);
    setBusy(true);
    router.push('/explorar');
  }

  function enterSubmits(e: KeyboardEvent<HTMLFieldSetElement>) {
    if (e.key === 'Enter' && (e.target as HTMLInputElement).type === 'radio') {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function keep() {
    focusNext.current = 'trigger';
    setSlot('resumed');
  }

  function startOver() {
    window.clearTimeout(pending.current);
    removeDraft();
    formRef.current?.reset();
    setError(false);
    setK(0);
    focusNext.current = 'radio';
    setSlot('cleared');
  }

  const hasDraft = slot === 'resumed' || slot === 'confirm';

  return (
    <form ref={formRef} id="pregunta-1" method="get" action="/explorar" className={`sheet ${s.form}`} onSubmit={submit} aria-busy={busy || undefined}>
      <Image className={s.cumbi} src="/brand/cumbi/curioso.svg" width={88} height={88} alt="Cumbi curioso, con un signo de pregunta" />
      <p className="q-progress">Pregunta 1 de {TOTAL}</p>
      <fieldset
        aria-describedby={error ? 'h-q1-error' : undefined}
        data-error={error || undefined}
        onKeyDown={(e) => {
          viaPointer.current = false;
          enterSubmits(e);
        }}
        onPointerDown={() => (viaPointer.current = true)}
        onChange={() => setError(false)}
      >
        <legend>
          <span className="q-prompt">¿Cuánto te gustaría hacer esto, aunque aún no sepas cómo?</span>
          <span className="q-activity">{QUESTIONS[0].text}</span>
        </legend>
        <Likert name="q1" idPrefix="h-q1" onTap={() => {
            if (!viaPointer.current) return;
            window.clearTimeout(pending.current);
            pending.current = window.setTimeout(() => formRef.current?.requestSubmit(), 300);
          }}>
          <p className="q-error" id="h-q1-error" role="alert">
            {error ? 'Elige una respuesta para seguir.' : ''}
          </p>
        </Likert>
      </fieldset>
      <button className={`btn no-js-only ${s.submit}`} type="submit">
        {hasDraft ? 'Continuar' : 'Siguiente'}
      </button>
      <div className={`q-note ${s.slot}`} aria-live="polite">
        {slot === 'first' && <p>Sin cuenta. Tus respuestas se guardan solo en este dispositivo.</p>}
        {slot === 'resumed' && (
          <p>
            <Link className="link" href="/explorar">
              Continúa donde quedaste
            </Link>
            : llevas {k} de {TOTAL}.{' '}
            <button
              ref={triggerRef}
              type="button"
              className="btn-quiet"
              onClick={() => {
                focusNext.current = 'keep';
                setSlot('confirm');
              }}
            >
              Empezar de nuevo
            </button>
          </p>
        )}
        {slot === 'results' && (
          <p>
            Ya tienes resultados en este dispositivo.{' '}
            <Link className="link" href="/resultados">
              Ver mis resultados
            </Link>
          </p>
        )}
        {slot === 'confirm' && (
          <div className="confirm" role="group" aria-labelledby="h-confirm" onKeyDown={(e) => e.key === 'Escape' && keep()}>
            <p id="h-confirm">
              {k === 1 ? '¿Borrar tu respuesta y empezar de nuevo?' : `¿Borrar tus ${k} respuestas y empezar de nuevo?`}
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn-quiet" onClick={startOver}>
                Borrar y empezar de nuevo
              </button>
              <button ref={keepRef} type="button" className="btn-quiet" onClick={keep}>
                Conservar mis respuestas
              </button>
            </div>
          </div>
        )}
        {slot === 'cleared' && <p>Listo. Empiezas desde la pregunta 1.</p>}
      </div>
      <noscript>
        <p className="q-note">Para seguir después de esta pregunta, activa JavaScript. Lo usamos para guardar tus respuestas en este dispositivo.</p>
      </noscript>
    </form>
  );
}
