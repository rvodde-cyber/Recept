import { trailerBeeldVoorkeurExt } from './trailerBeeldFormaat';

/**
 * Canonieke bestandsnaam (zonder ext.) per beeldbankcode voor afleveringstrailers.
 * Bestand: `public/beelden/<code>.jpg` (of `.webp`).
 */
export function trailerBeeldBasename(code: string): string {
  return code;
}

/** URL-volgorde: voorkeur uit register, daarna fallback-extensie. */
export function trailerBeeldUrlCandidates(code: string, baseUrl = '/'): readonly string[] {
  const file = trailerBeeldBasename(code);
  const root = `${baseUrl}beelden/`;
  const pref = trailerBeeldVoorkeurExt(code);
  const other = pref === 'jpg' ? 'webp' : 'jpg';
  return [`${root}${file}.${pref}`, `${root}${file}.${other}`] as const;
}

/** @deprecated gebruik trailerBeeldUrlCandidates */
export function trailerBeeldUrls(code: string, baseUrl = '/'): readonly [string, string] {
  const c = trailerBeeldUrlCandidates(code, baseUrl);
  return [c[0]!, c[1]!] as const;
}
