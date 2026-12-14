import { LIKERT_OPTIONS } from '@/lib/diagnosis';

// Five native radios, value 1..5 = LIKERT_OPTIONS index + 1. Controlled when `value` is given.
export default function Likert({ name, idPrefix, value, onPick }: { name: string; idPrefix: string; value?: number; onPick?: (v: number) => void }) {
  return (
    <div className="choices">
      {LIKERT_OPTIONS.map((label, i) => {
        const v = i + 1;
        const id = `${idPrefix}-${v}`;
        const control = value === undefined ? {} : { checked: value === v, onChange: () => onPick?.(v) };
        return (
          <div className="choice" key={id}>
            <input type="radio" name={name} id={id} value={v} required={i === 0} {...control} />
            <label htmlFor={id}>{label}</label>
          </div>
        );
      })}
    </div>
  );
}
