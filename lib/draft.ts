import { DIAGNOSIS_VERSION, QUESTIONS, restoreDiagnosis, type Answers, type DiagnosisResult } from './diagnosis';
import { draftKey, GUEST_DIAGNOSIS_KEY, readLocal, removeLocal, writeLocal } from './storage';

export const DRAFT_KEY = draftKey('guest');
export const TOTAL = QUESTIONS.length;
export interface Draft {
  version: typeof DIAGNOSIS_VERSION;
  answers: Answers;
  step: number;
}

const ids = new Set(QUESTIONS.map((q) => q.id));
const isAnswer = (v: unknown) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 5;
const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

// The old onboarding draft checks, minus `selected` (the chosen project now lives on the result).
export function validDraft(value: unknown): Draft | null {
  if (!isPlain(value) || value.version !== DIAGNOSIS_VERSION) return null;
  const { step, answers } = value;
  if (!Number.isInteger(step) || (step as number) < 1 || (step as number) > TOTAL || !isPlain(answers)) return null;
  if (Object.entries(answers).some(([k, v]) => !ids.has(k) || !isAnswer(v))) return null;
  return { version: DIAGNOSIS_VERSION, answers: { ...(answers as Answers) }, step: step as number };
}

export const answeredCount = (answers: Answers) => Object.keys(answers).length;

// The first of questions 2 to 18 with no answer, else 18.
export function firstUnanswered(answers: Answers) {
  for (let n = 2; n <= TOTAL; n++) if (!answers['Q' + n]) return n;
  return TOTAL;
}

export function readDraft(): { draft: Draft | null; corrupt: boolean } {
  const raw = readLocal(DRAFT_KEY);
  if (raw === null) return { draft: null, corrupt: false };
  let draft: Draft | null = null;
  try {
    draft = validDraft(JSON.parse(raw));
  } catch {}
  if (!draft) removeLocal(DRAFT_KEY);
  return { draft, corrupt: !draft };
}

// Set by /explorar right before it opens /resultados: focus moves to the results heading after that action, never on a plain load.
export const handoff = { focusResults: false };

export const saveDraft = (answers: Answers, step: number) =>
  writeLocal(DRAFT_KEY, JSON.stringify({ version: DIAGNOSIS_VERSION, answers, step }));
export const removeDraft = () => removeLocal(DRAFT_KEY);

// `unreadable` means a stored value exists but no longer restores.
export function readResult(): { result: DiagnosisResult | null; unreadable: boolean } {
  const raw = readLocal(GUEST_DIAGNOSIS_KEY);
  if (raw === null) return { result: null, unreadable: false };
  let result: DiagnosisResult | null = null;
  try {
    result = restoreDiagnosis(JSON.parse(raw));
  } catch {}
  return { result, unreadable: !result };
}

// The hero's answer to question 1, merged into whatever draft exists.
export function withQ1(draft: Draft | null, q1: number) {
  const answers: Answers = { ...(draft?.answers ?? {}), Q1: q1 };
  return { answers, step: firstUnanswered(answers) };
}

export function parseQ1(search: string) {
  const raw = new URLSearchParams(search).get('q1');
  return { q1: raw !== null && /^[1-5]$/.test(raw) ? Number(raw) : null, present: raw !== null };
}

// How /explorar starts: the stored draft, plus a no-JavaScript ?q1 from the hero form.
export function bootExplorar(search: string) {
  const { draft, corrupt } = readDraft();
  const { q1, present } = parseQ1(search);
  let answers: Answers = draft?.answers ?? {};
  let step = draft?.step ?? 1;
  let saved = true;
  if (q1 !== null) {
    ({ answers, step } = withQ1(draft, q1));
    saved = saveDraft(answers, step);
  }
  return {
    answers,
    step,
    saved,
    // The corrupt notice says "empiezas desde la pregunta 1", untrue once the hero answer moved us to 2.
    corrupt: corrupt && q1 === null,
    cleanUrl: present,
    resumed: Object.keys(answers).some((k) => k !== 'Q1'),
  };
}
