const KEY = 'recept-nabespreking-actief';

/** Standaard uit tot er inhoud voor alle delen is. Zet aan met `?nabespreking=aan`. */
export function loadNabesprekingActief(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function saveNabesprekingActief(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export function applyNabesprekingQueryParam(search: string): boolean {
  const raw = new URLSearchParams(search).get('nabespreking');
  if (raw === 'aan') {
    saveNabesprekingActief(true);
    return true;
  }
  if (raw === 'uit') {
    saveNabesprekingActief(false);
    return false;
  }
  return loadNabesprekingActief();
}