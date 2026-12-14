'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createDiagnosis, QUESTIONS, type Answers } from '@/lib/diagnosis';
import { answeredCount, bootExplorar, readResult, removeDraft, saveDraft, TOTAL } from '@/lib/draft';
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

  useEffect(() => {
    const storageOk = storageWorks();
    const b = bootExplorar(location.search);
    if (b.cleanUrl) history.replaceState(null, '', '/explorar');
    focusNext.current = 'h1';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage and the URL exist only in the browser; reading them during render would mismatch the server HTML.
    setAnswers(b.answers);
    setStep(b.step);
    setResumed(b.resumed);
    setWriteFailed(storageOk && !b.saved);
    setBoot({ storageOk, corrupt: b.corrupt, hasResult: !!readResult().result });
  }, []);

  useEffect(() => {
    if (boot) document.title = `Pregunta ${step} de ${TOTAL} | Cumbreal`;
  }, [boot, step]);

  // Focus lands after the render that changed the screen: the heading on a question change, so it is read first.
  // The target is kept until it exists: on the first commit the question is not rendered yet.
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

  function go(n: number) {
    setStep(n);
    setResumed(false);
    setProblem(null);
    setConfirming(false);
    focusNext.current = 'h1';
    persist(answers, n);
  }

  function pick(v: number) {
    const next = { ...answers, [qid]: v };
    setAnswers(next);
    setProblem(null);
    persist(next, step);
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!answers[qid]) {
      setProblem({ kind: 'pick' });
      focusNext.current = 'radio';
      return;
    }
    if (step < TOTAL) return go(step + 1);
    let result;
    try {
      result = createDiagnosis(answers);
    } catch {
      setProblem({ kind: 'missing', m: QUESTIONS.findIndex((q) => !answers[q.id]) + 1 });
      return;
    }
    writeLocal(GUEST_DIAGNOSIS_KEY, JSON.stringify(result));
    removeDraft();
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
        {!boot && (
          <p role="status" className="js-only q-note">
            Preparando tu exploración…
          </p>
        )}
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
        {/* Present and empty in the server HTML, so its first fill is announced. */}
        <p id="q-live" aria-live="polite" className={`q-progress ${s.live}`}>
          {boot && resumed && <span className={s.line}>Continúa donde quedaste.</span>}
          {boot && (
            <span className={s.line}>
              Pregunta {step} de {TOTAL}
            </span>
          )}
        </p>
        {boot && (
          <>
            <progress className={s.progress} max={TOTAL} value={step} aria-hidden="true" />
            <form ref={formRef} className={`sheet ${s.form}`} onSubmit={submit} noValidate>
              <fieldset
                key={qid}
                aria-describedby={problem ? 'q-error' : undefined}
                data-error={problem?.kind === 'pick' || undefined}
                onKeyDown={enterSubmits}
              >
                <legend>
                  <span className="q-prompt">¿Cuánto te gustaría hacer esto, aunque aún no sepas cómo?</span>
                  <h1 ref={h1Ref} tabIndex={-1} className={`q-activity ${s.h1}`}>
                    {QUESTIONS[step - 1].text}
                  </h1>
                </legend>
                <Likert name={qid} idPrefix={`q${step}`} value={answers[qid] ?? 0} onPick={pick} />
                <p id="q-error" role="alert" className="q-error">
                  {problem?.kind === 'pick' && 'Elige una respuesta para seguir.'}
                  {problem?.kind === 'missing' && `Falta responder la pregunta ${problem.m}.`}
                </p>
                {problem?.kind === 'missing' && (
                  <button type="button" className="btn-quiet" onClick={() => go(problem.m)}>
                    Ir a la pregunta {problem.m}
                  </button>
                )}
              </fieldset>
              <div className={s.actions}>
                <button type="submit" className="btn" aria-busy={busy || undefined}>
                  {step === TOTAL ? 'Ver mis resultados' : 'Siguiente'}
                </button>
                {step > 1 && (
                  <button type="button" className="btn-quiet" onClick={() => go(step - 1)}>
                    Anterior
                  </button>
                )}
              </div>
            </form>
            <div className={s.notes}>
              <div>
                <p className="q-note">Tus respuestas se guardan solo en este dispositivo.</p>
                {boot.hasResult && <p className="q-note">Tus resultados anteriores se guardan hasta que termines.</p>}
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
          </>
        )}
      </div>
    </div>
  );
}
