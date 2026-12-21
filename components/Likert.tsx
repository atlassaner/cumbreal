import type { ReactNode } from 'react';
import { LIKERT_OPTIONS } from '@/lib/diagnosis';

// Five native radios, value 1..5 = LIKERT_OPTIONS index + 1. Controlled when `value` is given.
// `children` (the error slot) sits right under the options, above the note.
export default function Likert({
  name,
  idPrefix,
  value,
  onPick,
  onTap,
  children,
}: {
  name: string;
  idPrefix: string;
  value?: number;
  onPick?: (v: number) => void;
  onTap?: (v: number) => void;
  children?: ReactNode;
}) {
  return (
    <>
    <div className="choices">
      {LIKERT_OPTIONS.map((label, i) => {
        const v = i + 1;
        const id = `${idPrefix}-${v}`;
        const control = value === undefined ? {} : { checked: value === v, onChange: () => onPick?.(v) };
        return (
          <div className="choice" key={id}>
            {/* Click also fires on an already-checked radio, so a tap on the kept answer still moves on. */}
            <input type="radio" name={name} id={id} value={v} required={i === 0} {...control} onClick={() => onTap?.(v)} />
            <label htmlFor={id}>{label}</label>
          </div>
        );
      })}
    </div>
    {children}
    {/* The keyboard half is read by screen readers always and shown once the options have keyboard focus (globals.css). */}
    <p className="q-note">
      Al elegir una respuesta pasas a la siguiente. <span className="q-kbd">Con el teclado, elige con las flechas y pulsa Enter.</span>
    </p>
    </>
  );
}
