'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { readResult } from '@/lib/draft';
import { addEntry, GEAR, levelFor, readJournal, removeEntry, type Entry } from '@/lib/journal';
import { PATHWAYS, routeBySlug, routeHref } from '@/lib/pathways';
import { dateEs } from '@/lib/results';
import { storageWorks } from '@/lib/storage';
import ConfirmButton from './ConfirmButton';
import s from './Journal.module.css';

type Problem = null | 'ruta' | 'texto';
const PROBLEMS = { ruta: 'Elige una ruta para guardar.', texto: 'Escribe qué hiciste para guardar.' };

// /mi-recorrido: a log kept in this browser. Nobody reviews an entry, so the level only counts them.
export default function Journal() {
  const listRef = useRef<HTMLHeadingElement>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [notice, setNotice] = useState<'' | 'blocked' | 'unreadable'>('');
  const [route, setRoute] = useState('');
  const [problem, setProblem] = useState<Problem>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const { entries, unreadable } = readJournal();
    const asked = routeBySlug(new URLSearchParams(location.search).get('ruta'))?.id;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage and the URL exist only in the browser; reading them during render would mismatch the server HTML.
    setRoute(asked || readResult().result?.selectedPathwayId || entries[0]?.route || '');
    setNotice(!storageWorks() ? 'blocked' : unreadable ? 'unreadable' : '');
    setEntries(entries);
  }, []);

  const count = entries?.length ?? 0;
  const level = levelFor(count);
  const chosen = PATHWAYS.find((p) => p.id === route);

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const text = form.texto.value.trim();
    const wrong: Problem = !route ? 'ruta' : !text ? 'texto' : null;
    setProblem(wrong);
    setStatus('');
    if (wrong) return form[wrong].focus();
    const kept = addEntry({ date: new Date().toISOString(), route, text, evidence: form.evidencia.value.trim() });
    form.texto.value = '';
    form.evidencia.value = '';
    const next = readJournal().entries;
    setEntries(next);
    const gear = levelFor(next.length) > level ? ` Cumbi recibió ${GEAR[levelFor(next.length) - 1]}.` : '';
    setStatus(
      (kept
        ? 'Registro guardado en este dispositivo.'
        : 'Registro anotado, pero no se pudo guardar: se pierde si cierras o recargas la página.') + gear,
    );
  }

  function remove(date: string) {
    removeEntry(date);
    setEntries(readJournal().entries);
    setStatus('');
    listRef.current?.focus();
  }

  return (
    <div className={`js-only ${s.page}`}>
      <header className={s.head}>
        <h1 className={s.h1}>Tu recorrido</h1>
        <p className={s.lede}>Anota cada avance de tu proyecto, aunque sea pequeño.</p>
      </header>

      <div className={s.level}>
        <Image src={`/brand/cumbi/level-${level}.svg`} width={200} height={200} alt={`Cumbi con ${GEAR[level - 1]}`} loading="eager" />
        <div className={s.levelText}>
          {entries && (
            <>
              <p>
                <strong>
                  Nivel {level} de {GEAR.length}
                </strong>
              </p>
              <p>{level < GEAR.length ? `Con tu próximo registro, Cumbi recibe ${GEAR[level]}.` : 'Cumbi ya tiene todo su equipo.'}</p>
              <p className="q-note">Cada registro sube un nivel, hasta el 5. No mide tu capacidad.</p>
            </>
          )}
        </div>
      </div>

      <form className={`sheet ${s.form}`} onSubmit={save} noValidate>
        {notice && (
          <p role="status" className={s.notice}>
            {notice === 'blocked'
              ? 'Este navegador no deja guardar datos. Puedes escribir igual, pero tus registros se pierden si cierras o recargas la página.'
              : 'No pudimos leer una parte de tus registros guardados. Si guardas o borras un registro, esa parte se pierde.'}
          </p>
        )}
        <div className={s.field}>
          <label htmlFor="ruta">Ruta de tu proyecto</label>
          <select
            id="ruta"
            name="ruta"
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            required
            aria-invalid={problem === 'ruta' || undefined}
            aria-describedby={problem === 'ruta' ? 'falta proyecto' : 'proyecto'}
          >
            <option value="">Elige una ruta</option>
            {PATHWAYS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <p id="proyecto" className={s.hint}>
            {chosen ? (
              <>
                {chosen.starterProject}{' '}
                <Link className="link" href={routeHref(chosen.id)}>
                  Ver la ruta
                </Link>
              </>
            ) : (
              'Cada ruta propone un proyecto para empezar.'
            )}
          </p>
        </div>
        <div className={s.field}>
          <label htmlFor="texto">¿Qué hiciste y qué aprendiste?</label>
          <textarea
            id="texto"
            name="texto"
            rows={4}
            maxLength={2000}
            required
            aria-invalid={problem === 'texto' || undefined}
            aria-describedby={problem === 'texto' ? 'falta' : undefined}
          />
        </div>
        <div className={s.field}>
          <label htmlFor="evidencia">¿Dónde guardaste la evidencia? (opcional)</label>
          <input id="evidencia" name="evidencia" type="text" maxLength={300} autoComplete="off" aria-describedby="evidencia-nota" />
          <p id="evidencia-nota" className={s.hint}>
            Por ejemplo: fotos en mi teléfono, mi cuaderno o un enlace. Se guarda solo el texto, y solo en este dispositivo.
          </p>
        </div>
        {problem && (
          <p id="falta" role="alert" className="q-error">
            {PROBLEMS[problem]}
          </p>
        )}
        <button className="btn" type="submit">
          Guardar registro
        </button>
        <p role="status" className={s.status}>
          {status}
        </p>
      </form>

      <section className={s.log} aria-labelledby="registros">
        <h2 id="registros" ref={listRef} tabIndex={-1} className={s.h2}>
          {count === 0 ? 'Todavía no hay registros.' : count === 1 ? 'Un registro.' : `${count} registros.`}
        </h2>
        {entries && count === 0 && <p className={s.lede}>El primero puede ser una idea, un boceto o una pregunta que te hiciste.</p>}
        {count > 0 && (
          <ol className={s.entries}>
            {entries!.map((e) => (
              <li key={e.date}>
                <time dateTime={e.date}>{dateEs(e.date)}</time>
                <div>
                  <h3 className={s.h3}>{PATHWAYS.find((p) => p.id === e.route)!.title}</h3>
                  <p className={s.text}>{e.text}</p>
                  {e.evidence && <p className={s.text}>Evidencia: {e.evidence}</p>}
                  <ConfirmButton
                    label="Borrar este registro"
                    ask="¿Borrar este registro? No se puede deshacer."
                    yes="Borrar"
                    no="Conservar"
                    onYes={() => remove(e.date)}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
