'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createDiagnosis, QUESTIONS, type Answers } from '@/lib/diagnosis';
import { answeredCount, bootExplorar, handoff, readResult, removeDraft, saveDraft, TOTAL } from '@/lib/draft';
import { GUEST_DIAGNOSIS_KEY, storageWorks, writeLocal } from '@/lib/storage';
import Likert from './Likert';
import s from './Explorer.module.css';

type Focus = 'h1' | 'radio' | 'trigger' | 'keep' | null;
type Problem = null | { kind: 'pick' } | { kind: 'missing'; m: number };

// The 18 questions, one per screen (rebuild/ux.md §1.2, §2.2, §3). No auto-advance: a radio change only saves.
export default function Explorer() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<Focus>(null);
  const [boot, setBoot] = useState<null | { storageOk: boolean; corrupt: boolean; hasResult: boolean }>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(1);
  const [resumed, setResumed] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [writeFailed, setWriteFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  // Which way the question sheet slides in; null on first paint so question 1 is never held back.
  const [enter, setEnter] = useState<null | 'fwd' | 'back'>(null);
  // A pointer pick waits 0.3 s on screen before moving on, so the student sees what they chose.
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(pending.current), []);

  useEffect(() => {
    const storageOk = storageWorks();
    const b = bootExplorar(location.search);
    if (b.cleanUrl) history.replaceState(null, '', '/explorar');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage and the URL exist only in the browser; reading them during render would mismatch the server HTML.
    setAnswers(b.answers);
    setStep(b.step);
    setResumed(b.resumed);
    setWriteFailed(storageOk && !b.saved);
    setBoot({ storageOk, corrupt: b.corrupt, hasResult: !!readResult().result });
  }, []);

  useEffect(() => {
    if (!boot) return;
    const want = `Pregunta ${step} de ${TOTAL} | Cumbreal`;
    const set = () => {
      if (location.pathname === '/explorar' && document.title !== want) document.title = want;
    };
    set();
    // On a direct load Next hydrates its metadata <title> after this effect and puts the static title back.
    const mo = new MutationObserver(set);
    mo.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => mo.disconnect();
  }, [boot, step]);

  // Focus lands after the render that an action changed: the heading on a question change, so it is read first.
  // A plain page load moves nothing; the live region announces the question instead.
  useEffect(() => {
    const t = focusNext.current;
    const el = t === 'radio' ? formRef.current?.querySelector<HTMLInputElement>('input[type="radio"]') : t && { h1: h1Ref, trigger: triggerRef, keep: keepRef }[t].current;
    if (!el) return;
    focusNext.current = null;
    el.focus();
  });

  const qid = `Q${step}`;
  const count = answeredCount(answers);

  function persist(next: Answers, n: number) {
    if (!saveDraft(next, n) && boot?.storageOk) setWriteFailed(true);
  }

  function go(n: number, a: Answers = answers) {
    window.clearTimeout(pending.current);
    setEnter(n < step ? 'back' : 'fwd');
    setStep(n);
    setResumed(false);
    setProblem(null);
    setConfirming(false);
    focusNext.current = 'h1';
    persist(a, n);
  }

  function pick(v: number) {
    const next = { ...answers, [qid]: v };
    setAnswers(next);
    setProblem(null);
    persist(next, step);
    return next;
  }

  // Arrow keys check a radio and fire change and click too, so only a pointer pick moves on (WCAG 3.2.2).
  const viaPointer = useRef(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    window.clearTimeout(pending.current);
    advance(answers);
  }

  function advance(a: Answers) {
    if (!a[qid]) {
      setProblem({ kind: 'pick' });
      focusNext.current = 'radio';
      return;
    }
    if (step < TOTAL) return go(step + 1, a);
    let result;
    try {
      result = createDiagnosis(a);
    } catch {
      setProblem({ kind: 'missing', m: QUESTIONS.findIndex((q) => !answers[q.id]) + 1 });
      return;
    }
    writeLocal(GUEST_DIAGNOSIS_KEY, JSON.stringify(result));
    removeDraft();
    handoff.focusResults = true;
    setBusy(true);
    router.push('/resultados');
  }

  function enterSubmits(e: KeyboardEvent<HTMLFieldSetElement>) {
    if (e.key === 'Enter' && (e.target as HTMLInputElement).type === 'radio') {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function keep() {
    focusNext.current = 'trigger';
    setConfirming(false);
  }

  function startOver() {
    window.clearTimeout(pending.current);
    removeDraft();
    setAnswers({});
    setStep(1);
    setResumed(false);
    setProblem(null);
    setConfirming(false);
    focusNext.current = 'h1';
  }

  return (
    <div className={s.wrap}>
      <Image className={s.cumbi} src="/brand/cumbi/curioso.svg" width={160} height={160} alt="Cumbi curioso, con un signo de pregunta" loading="eager" />
      <div className={s.col}>
        {boot && !boot.storageOk && (
          <p role="status" className={s.notice}>
            Este navegador no deja guardar datos, por ejemplo en algunos modos privados. Puedes responder igual, pero si cierras o recargas la página se pierden tus respuestas.
          </p>
        )}
        {boot?.corrupt && (
          <p role="status" className={s.notice}>
            No pudimos leer tus respuestas guardadas, así que empiezas desde la pregunta 1.
          </p>
        )}
        {writeFailed && (
          <p role="alert" className={s.notice}>
            No pudimos guardar tu última respuesta en este dispositivo. Sigue en pantalla, pero se pierde si cierras o recargas la página.
          </p>
        )}
        {/* Question 1 is in the server HTML, so it paints before hydration (hidden without JavaScript, where <noscript> speaks).
            The live region starts at "Pregunta 1 de 18"; a resumed or ?q1 load changes it, and that change is announced. */}
        <div className="js-only">
          <p id="q-live" aria-live="polite" className={`q-progress ${s.live}`}>
            {resumed && <span className={s.line}>Continúa donde quedaste.</span>}
            <span className={s.line}>
              Pregunta {step} de {TOTAL}
            </span>
          </p>
          <progress className={s.progress} max={TOTAL} value={step} aria-hidden="true" />
          {/* Before hydration a submit still works: question 1 goes out as ?q1, as from the home form. */}
          <form ref={formRef} method="get" action="/explorar" className={`sheet ${s.form}`} onSubmit={submit} noValidate aria-busy={busy || undefined}>
            <fieldset
              key={qid}
              aria-describedby={problem ? 'q-error' : undefined}
              data-error={problem?.kind === 'pick' || undefined}
              data-enter={enter ?? undefined}
              onKeyDown={(e) => {
                viaPointer.current = false;
                enterSubmits(e);
              }}
              onPointerDown={() => (viaPointer.current = true)}
            >
              <legend>
                <span className="q-prompt">¿Cuánto te gustaría hacer esto, aunque aún no sepas cómo?</span>
                <h1 ref={h1Ref} tabIndex={-1} className="q-activity">
                  {QUESTIONS[step - 1].text}
                </h1>
              </legend>
              <Likert
                name={`q${step}`}
                idPrefix={`q${step}`}
                value={answers[qid] ?? 0}
                onPick={(v) => !viaPointer.current && pick(v)}
                onTap={(v) => {
                  if (!viaPointer.current) return;
                  const a = pick(v);
                  window.clearTimeout(pending.current);
                  pending.current = window.setTimeout(() => advance(a), 300);
                }}
              >
                <p id="q-error" role="alert" className="q-error">
                  {problem?.kind === 'pick' && 'Elige una respuesta para seguir.'}
                  {problem?.kind === 'missing' && `Falta responder la pregunta ${problem.m}.`}
                </p>
                {problem?.kind === 'missing' && (
                  <button type="button" className="btn-quiet" onClick={() => go(problem.m)}>
                    Ir a la pregunta {problem.m}
                  </button>
                )}
              </Likert>
            </fieldset>
            <div className={s.actions}>
              {step > 1 && (
                <button type="button" className={`btn ${s.back}`} onClick={() => go(step - 1)}>
                  Anterior
                </button>
              )}
            </div>
          </form>
          <div className={s.notes}>
            <div>
              <p className="q-note">Tus respuestas se guardan solo en este dispositivo.</p>
              {boot?.hasResult && <p className="q-note">Tus resultados anteriores se guardan hasta que termines.</p>}
            </div>
            {count > 0 && !confirming && (
              <button
                ref={triggerRef}
                type="button"
                className="btn-quiet"
                onClick={() => {
                  focusNext.current = 'keep';
                  setConfirming(true);
                }}
              >
                Empezar de nuevo
              </button>
            )}
            {confirming && (
              <div className="confirm" role="group" aria-labelledby="x-confirm" onKeyDown={(e) => e.key === 'Escape' && keep()}>
                <p id="x-confirm">{count === 1 ? '¿Borrar tu respuesta y empezar de nuevo?' : `¿Borrar tus ${count} respuestas y empezar de nuevo?`}</p>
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
          </div>
        </div>
      </div>
    </div>
  );
}
