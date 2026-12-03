import { trailerBeeldUrlCandidates } from '@data/trailerBeeld';

export type TrailerBeeldProbe =
  | { status: 'ok'; url: string }
  | { status: 'missing' }
  | { status: 'timeout' };

/** Laadt trailerbeeld; geen webp-probe voor jpg-only codes (zie trailerBeeldFormaat). */
export function probeTrailerBeeld(
  code: string,
  baseUrl: string,
  opts?: { timeoutMs?: number },
): Promise<TrailerBeeldProbe> {
  const urls = trailerBeeldUrlCandidates(code, baseUrl);
  return new Promise((resolve) => {
    let settled = false;
    let timeoutId = 0;

    const finish = (result: TrailerBeeldProbe) => {
      if (settled) return;
      settled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
      resolve(result);
    };

    if (opts?.timeoutMs != null && opts.timeoutMs > 0) {
      timeoutId = window.setTimeout(() => finish({ status: 'timeout' }), opts.timeoutMs);
    }

    const tryNext = (rest: string[]) => {
      if (rest.length === 0) {
        finish({ status: 'missing' });
        return;
      }
      const url = rest[0]!;
      const tail = rest.slice(1);
      if (!url) {
        finish({ status: 'missing' });
        return;
      }
      const img = new Image();
      img.onload = () => finish({ status: 'ok', url });
      img.onerror = () => tryNext(tail);
      img.src = url;
    };
    tryNext([...urls]);
  });
}

/** @deprecated gebruik probeTrailerBeeld */
export function probeBeeldUrl(code: string, baseUrl: string): Promise<string | null> {
  return probeTrailerBeeld(code, baseUrl).then((r) => (r.status === 'ok' ? r.url : null));
}