// Every browser-storage key lives here, so deleting a profile cannot miss one.
export const GUEST_DIAGNOSIS_KEY = 'cumbreal_diagnosis_guest_v1';
export const progressKey = (userId: string) => 'cumbreal_v2_progress:' + userId;
export const draftKey = (userId: string) => 'cumbreal_diagnosis_draft_v2:' + userId;

// Per-user keys all end with ":<userId>".
export function clearUserData(userId: string) {
  Object.keys(localStorage)
    .filter((k) => k.startsWith('cumbreal_') && k.endsWith(':' + userId))
    .forEach((k) => localStorage.removeItem(k));
}

// When storage is blocked, React state dies on the route change to /resultados; this keeps answers for the visit.
const memory = new Map<string, string>();

export function readLocal(key: string): string | null {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Returns false when the value only lives in memory.
export function writeLocal(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
    return true;
  } catch {
    memory.set(key, value);
    return false;
  }
}

export function removeLocal(key: string) {
  memory.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {}
}

// "Borrar mis datos" means everything Cumbreal ever left on this device, old live-site keys included.
export function clearLocalData() {
  memory.clear();
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const store = globalThis[name];
      for (let i = store.length - 1; i >= 0; i--) {
        const key = store.key(i);
        if (key?.startsWith('cumbreal_')) store.removeItem(key);
      }
    } catch {}
  }
}

export function storageWorks() {
  const ok = writeLocal('cumbreal_probe', '1');
  removeLocal('cumbreal_probe');
  return ok;
}
