import { PATHWAYS } from './pathways';
import { progressKey, readLocal, writeLocal } from './storage';

export const JOURNAL_KEY = progressKey('guest');
// `date` is the ISO moment it was saved, and the entry's identity.
export interface Entry {
  date: string;
  route: string;
  text: string;
  evidence: string;
}

const isEntry = (v: unknown): v is Entry => {
  const e = v as Entry;
  return (
    !!e &&
    typeof e === 'object' &&
    typeof e.text === 'string' &&
    typeof e.evidence === 'string' &&
    typeof e.date === 'string' &&
    Number.isFinite(Date.parse(e.date)) &&
    PATHWAYS.some((p) => p.id === e.route)
  );
};

// `unreadable` means something stored could not be read; whatever still can be is kept.
export function readJournal(): { entries: Entry[]; unreadable: boolean } {
  const raw = readLocal(JOURNAL_KEY);
  if (raw === null) return { entries: [], unreadable: false };
  try {
    const list: unknown = JSON.parse(raw);
    if (Array.isArray(list)) {
      const entries = list.filter(isEntry);
      return { entries, unreadable: entries.length < list.length };
    }
  } catch {}
  return { entries: [], unreadable: true };
}

// Both re-read storage first, so an entry saved in another tab is never overwritten.
const write = (entries: Entry[]) => writeLocal(JOURNAL_KEY, JSON.stringify(entries));
export const addEntry = (e: Entry) => write([e, ...readJournal().entries]);
export const removeEntry = (date: string) => write(readJournal().entries.filter((e) => e.date !== date));

// Cumbi starts with the backpack and gets one more piece for each entry (level-1.svg to level-5.svg).
export const GEAR = ['una mochila', 'una bufanda', 'un piolet', 'una cuerda', 'una bandera'];
export const levelFor = (count: number) => Math.min(GEAR.length, count + 1);
