'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createDiagnosis, type DiagnosisResult } from '@/lib/diagnosis';
import { answeredCount, handoff, readDraft, readResult, TOTAL } from '@/lib/draft';
import { PATHWAYS } from '@/lib/pathways';
import { listEs, points, routeGroups, scoreOrder, type RouteItem } from '@/lib/results';
import { DIMENSIONS, HOLLAND_TYPES } from '@/lib/riasec';
import { clearLocalData, GUEST_DIAGNOSIS_KEY, storageWorks, writeLocal } from '@/lib/storage';
import s from './Results.module.css';

type View = { kind: 'result'; r: DiagnosisResult } | { kind: 'empty'; draft: number; unreadable: boolean; deleted: boolean };
type Focus = 'h1' | 'trigger' | 'keep' | null;

const LEADS = {
  'low-interest':
    'Ninguna área pasó de 6 de 12, la mitad de la escala, así que no ordenamos las rutas. Pasa a veces cuando estas actividades todavía no te dicen mucho. Abajo puedes elegir un proyecto para probar algo concreto.',
  'no-interest':
    'Marcaste «Me desagrada mucho» en las 18 actividades, así que no hay nada que ordenar. Es una respuesta válida. Mira las ocho rutas: quizás te interesa algo que estas preguntas no cubren.',
};

const date = (iso: string) => new Intl.DateTimeFormat('es-SV', { dateStyle: 'long' }).format(new Date(iso));

function lead(r: DiagnosisResult) {
  if (r.status === 'differentiated') return `Lo que más te interesó: ${listEs(scoreOrder(r).slice(0, 3).map((d) => HOLLAND_TYPES[d].name))}.`;
  if (r.status === 'flat') return `Tus seis áreas quedaron en ${points(r.vector[0])} de 12, así que no las ordenamos: cualquier orden sería inventado.`;
  return LEADS[r.status];
}

// Every state of /resultados (rebuild/ux.md §2.3 to §5.6), plus the one-page print sheet (§4.6).
export default function Results() {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<Focus>(null);
  const [view, setView] = useState<View | null>(null);
  const [storageOk, setStorageOk] = useState(true);
  const [saved, setSaved] = useState<'' | 'saved' | 'memory'>('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const { result, unreadable } = readResult();
    const { draft } = readDraft();
    // Focus moves only when the student arrives by finishing the questions; a plain load leaves it where the browser puts it.
    if (handoff.focusResults) focusNext.current = 'h1';
    handoff.focusResults = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser; reading it during render would mismatch the server HTML.
    setStorageOk(storageWorks());
    setView(result ? { kind: 'result', r: result } : { kind: 'empty', draft: draft ? answeredCount(draft.answers) : 0, unreadable, deleted: false });
  }, []);

  useEffect(() => {
    const t = focusNext.current;
    const el = t && { h1: h1Ref, trigger: triggerRef, keep: keepRef }[t].current;
    if (!el) return;
    focusNext.current = null;
    el.focus();
  });

  const r = view?.kind === 'result' ? view.r : null;
  const ranked = r?.status === 'differentiated';
  const order = r ? scoreOrder(r) : [];
  const { matched, rest } = r ? routeGroups(r) : { matched: [], rest: [] };
  const chosen = PATHWAYS.find((p) => p.id === r?.selectedPathwayId);

  function choose(id: string) {
    const next = createDiagnosis(r!.answers, id, r!.completedAt);
    setSaved(writeLocal(GUEST_DIAGNOSIS_KEY, JSON.stringify(next)) ? 'saved' : 'memory');
    setView({ kind: 'result', r: next });
  }

  function keep() {
    focusNext.current = 'trigger';
    setConfirming(false);
  }

  function erase() {
    clearLocalData();
    setConfirming(false);
    focusNext.current = 'h1';
    setView({ kind: 'empty', draft: 0, unreadable: false, deleted: true });
  }

  const option = (item: RouteItem) => {
    const id = `p-${item.pathway.id}`;
    return (
      <div className={s.option} key={id}>
        <input type="radio" name="proyecto" id={id} value={item.pathway.id} checked={r?.selectedPathwayId === item.pathway.id} onChange={() => choose(item.pathway.id)} aria-describedby={`${id}-d`} />
        <label htmlFor={id}>{item.pathway.title}</label>
        <div id={`${id}-d`} className={s.optionText}>
          {item.why && <p>{item.why}</p>}
          <p>Proyecto: {item.pathway.starterProject}</p>
        </div>
      </div>
    );
  };

  // The heading and Cumbi are in the server HTML for every state, so the largest text paints before hydration and
  // nothing above the fold moves when the state is read. Hidden without JavaScript, where <noscript> speaks.
  return (
    <>
      <article className={`js-only ${s.page}`}>
        <header className={s.head}>
          <h1 ref={h1Ref} tabIndex={-1} className={s.h1}>
            Tu exploración de intereses
          </h1>
          <Image className={s.cumbi} src="/brand/cumbi/leyendo.svg" width={160} height={160} alt="Cumbi leyendo un libro" loading="eager" />
          <div className={s.intro}>
            {!view && (
              <p role="status" className="q-note">
                Abriendo tus resultados…
              </p>
            )}
            {!storageOk && (
              <p role="status" className={s.notice}>
                Este navegador no deja guardar datos. Si cierras o recargas la página, se pierde este resultado. Imprime tu hoja o toma capturas antes de salir.
              </p>
            )}
            {view?.kind === 'empty' && (
              <div className={`sheet ${s.empty}`}>
                {view.unreadable && (
                  <p role="status" className={s.notice}>
                    No pudimos leer el resultado guardado en este dispositivo. Puedes responder otra vez.
                  </p>
                )}
                {view.deleted && (
                  <p role="status" className={s.notice}>
                    Borramos tus datos de este dispositivo.
                  </p>
                )}
                {/* One block under the page heading: the state in bold, then what to do (Hallmark: headline, one sentence, action). */}
                {view.draft > 0 ? (
                  <>
                    <p className={s.lead}>
                      <strong>Todavía no hay resultados aquí.</strong> Tienes una exploración a medias: llevas {view.draft} de {TOTAL}.
                    </p>
                    <Link className="btn" href="/explorar">
                      Continúa donde quedaste
                    </Link>
                  </>
                ) : (
                  <>
                    <p className={s.lead}>
                      <strong>Todavía no hay resultados aquí.</strong> Los resultados se guardan solo en el navegador donde respondiste. Si respondiste en otro teléfono o borraste tus datos, no aparecen aquí.
                    </p>
                    <Link className="btn" href="/explorar">
                      Empezar la exploración
                    </Link>
                  </>
                )}
              </div>
            )}
            {r && (
              <>
                <p className={s.lead}>{lead(r)}</p>
                {ranked && <p className={s.lead}>Describe tus intereses de hoy. No mide tu capacidad ni decide por ti.</p>}
                {ranked && r.tied && (
                  <p className={s.notice}>
                    Algunas de tus áreas más altas quedaron empatadas. Entre ellas seguimos un orden fijo (Realista, Investigador, Artístico, Social, Emprendedor, Convencional), no una preferencia tuya.
                  </p>
                )}
                <p className={s.date}>Respondiste el {date(r.completedAt)}.</p>
              </>
            )}
          </div>
        </header>

        {r && (
          <>
            <section className={s.section} aria-labelledby="areas">
              <h2 id="areas" className={s.h2}>
                Tus seis áreas
              </h2>
              <p className={s.caption}>Puntos de 0 a 12 en cada área.</p>
              <ul className={s.scores}>
                {order.map((d) => {
                  const p = points(r.vector[DIMENSIONS.indexOf(d)]);
                  return (
                    <li key={d}>
                      <p className={s.area}>
                        <span>{HOLLAND_TYPES[d].name}</span>
                        <span className="num">{p} de 12</span>
                      </p>
                      <div className={s.bar} aria-hidden="true">
                        <span style={{ '--p': p / 12 } as CSSProperties} />
                      </div>
                      <p className={s.desc}>{HOLLAND_TYPES[d].description}</p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={s.section} aria-labelledby="rutas">
              <h2 id="rutas" className={s.h2}>
                {ranked ? 'Rutas que se parecen a tus respuestas' : 'Las ocho rutas'}
              </h2>
              <p className={s.caption}>
                {ranked
                  ? 'Ordenadas por parecido. El parecido no es una probabilidad de éxito ni de empleo.'
                  : 'Sin orden, porque tus respuestas no muestran una preferencia clara. Elige el proyecto que te dé curiosidad.'}
              </p>
              <fieldset className={s.picks}>
                <legend className={s.legend}>Elige un proyecto para empezar</legend>
                <p role="status" className={s.saved}>
                  {saved === 'saved' && 'Guardado en este dispositivo.'}
                  {saved === 'memory' && 'Elegido. No se pudo guardar en este dispositivo.'}
                </p>
                <div className={s.options}>{matched.map(option)}</div>
                {ranked && <h3 className={s.h3}>Las otras rutas</h3>}
                <div className={s.options}>{rest.map(option)}</div>
              </fieldset>
            </section>

            <section className={s.section} aria-labelledby="proyecto">
              <h2 id="proyecto" className={s.h2}>
                Tu proyecto para empezar
              </h2>
              {chosen ? (
                <>
                  <h3 className={s.h3}>{chosen.title}</h3>
                  <p className={s.body}>{chosen.starterProject}</p>
                  <p className={s.body}>Qué guardar como evidencia: {chosen.evidence}</p>
                </>
              ) : (
                <p className={s.body}>Todavía no elegiste un proyecto. Elige uno arriba.</p>
              )}
            </section>

            <section className={s.section} aria-labelledby="imprimir">
              <h2 id="imprimir" className={s.h2}>
                Llévalo a tu orientador
              </h2>
              <p className={s.body}>Imprime una hoja con tus seis áreas, tus rutas y tu proyecto, con espacio para anotar lo que aprendas. También puedes guardarla como PDF.</p>
              <button type="button" className={`btn ${s.print}`} onClick={() => window.print()}>
                Imprimir mi hoja
              </button>
              <p className="q-note">¿No se abre la impresión? Toma capturas de esta página.</p>
            </section>

            <section className={s.section} aria-labelledby="calculo">
              <h2 id="calculo" className={s.h2}>
                Cómo se calculó
              </h2>
              <p className={s.body}>
                Respondiste 18 actividades, tres por cada área. Cada respuesta vale de 0 (Me desagrada mucho) a 4 (Me entusiasma mucho), así que cada área va de 0 a 12.
              </p>
              <p className={s.body}>
                Luego comparamos tus seis puntos con el perfil de cada una de las 8 rutas (similitud coseno). Esos perfiles son una propuesta editorial. Si ninguna área pasa de 6 o todas quedan iguales, no ordenamos las rutas.
              </p>
              <p className={s.body}>
                Estas 18 preguntas no tienen validación psicométrica. Para otra mirada, prueba el{' '}
                <a className="link" href="https://onetinterestprofiler.org/es/">
                  Perfil de intereses O*NET en español
                </a>
                : 30 preguntas, en otro sitio y con información de Estados Unidos. No le enviamos tus respuestas.
              </p>
            </section>

            <div className={s.again}>
              <p>
                <Link className={`link ${s.tall}`} href="/explorar">
                  Responder otra vez
                </Link>
              </p>
              <p className="q-note">Tus respuestas y tu resultado se guardan solo en este navegador.</p>
              {!confirming ? (
                <button
                  ref={triggerRef}
                  type="button"
                  className="btn-quiet"
                  onClick={() => {
                    focusNext.current = 'keep';
                    setConfirming(true);
                  }}
                >
                  Borrar mis datos de este dispositivo
                </button>
              ) : (
                <div className="confirm" role="group" aria-labelledby="d-confirm" aria-describedby="d-detail" onKeyDown={(e) => e.key === 'Escape' && keep()}>
                  <p id="d-confirm" className={s.ask}>
                    ¿Borrar tus datos de este dispositivo?
                  </p>
                  <p id="d-detail">Se borran tus respuestas, tu resultado y el proyecto que elegiste. No se puede deshacer.</p>
                  <div className="confirm-actions">
                    <button type="button" className="btn-quiet" onClick={erase}>
                      Borrar mis datos
                    </button>
                    <button ref={keepRef} type="button" className="btn-quiet" onClick={keep}>
                      Conservar mis datos
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </article>

      {r && <PrintSheet r={r} matched={matched} order={order} />}
    </>
  );
}

// The one-page sheet for the orientador, in the first person because the student hands it over. Print only.
function PrintSheet({ r, matched, order }: { r: DiagnosisResult; matched: RouteItem[]; order: ReturnType<typeof scoreOrder> }) {
  const ranked = r.status === 'differentiated';
  const chosen = PATHWAYS.find((p) => p.id === r.selectedPathwayId);
  const wildcard = r.wildcardId ? PATHWAYS.find((p) => p.id === r.wildcardId) : undefined;
  return (
    <div className={s.sheet}>
      <Image className={s.sheetLogo} src="/brand/cumbreal-logo-64.webp" width={180} height={32} alt="" />
      <h2 className={s.sheetTitle}>Mi exploración de intereses</h2>
      <p>Fecha: {date(r.completedAt)}</p>
      <p>Exploración de intereses de 18 preguntas. No es un diagnóstico ni una prueba validada: describe mis intereses de ese día.</p>

      <h3>Mis seis áreas (de 0 a 12)</h3>
      <ul className={s.sheetScores}>
        {order.map((d) => {
          const p = points(r.vector[DIMENSIONS.indexOf(d)]);
          return (
            <li key={d}>
              <span>{HOLLAND_TYPES[d].name}</span>
              <span className={s.sheetBar}>
                <span style={{ '--p': p / 12 } as CSSProperties} />
              </span>
              <span className="num">{p} de 12</span>
            </li>
          );
        })}
      </ul>
      <p>
        {ranked
          ? `Tres áreas más altas: ${listEs(order.slice(0, 3).map((d) => HOLLAND_TYPES[d].name))} (código Holland ${r.code}).`
          : lead(r)}
      </p>

      <h3>Rutas que se parecen a mis respuestas</h3>
      {ranked ? (
        <>
          <ol>
            {matched.slice(0, 3).map((m) => (
              <li key={m.pathway.id}>
                {m.pathway.title}
                {m.shared.length > 0 && `: coincide sobre todo en ${listEs(m.shared.map((d) => HOLLAND_TYPES[d].name))}.`}
              </li>
            ))}
          </ol>
          {wildcard && <p>Para ampliar: {wildcard.title}</p>}
        </>
      ) : (
        <p>Sin rutas ordenadas: mis respuestas no mostraron una preferencia clara.</p>
      )}

      <h3>Proyecto elegido</h3>
      {chosen ? (
        <>
          <p>{chosen.title}</p>
          <p>{chosen.starterProject}</p>
          <p>Qué guardar como evidencia: {chosen.evidence}</p>
        </>
      ) : (
        <p>Todavía no elegí un proyecto.</p>
      )}

      <h3>Lo que hice y lo que aprendí</h3>
      <div className={s.lines}>
        <span />
        <span />
        <span />
      </div>
      <h3>Preguntas para mi orientador</h3>
      <div className={s.lines}>
        <span />
        <span />
      </div>

      <p className={s.sheetSmall}>
        Cómo se calculó: tres actividades por área, cada respuesta de 0 a 4. Las rutas se compararon por similitud coseno con perfiles editoriales. Sin validación psicométrica. Otra referencia:
        onetinterestprofiler.org/es
      </p>
      <p className={s.sheetSmall}>{typeof location === 'undefined' ? '' : location.host}</p>
    </div>
  );
}
