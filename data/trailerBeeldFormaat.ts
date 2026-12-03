/**
 * Bekende extensie per trailercode in public/beelden.
 * Voorkomt onnodige .webp-requests voor jpg-only codes (alle afleveringstrailers).
 * Alleen .webp-codes staan hier expliciet; overige codes → jpg eerst, webp als vangnet.
 */
export const TRAILER_BEELD_WEBP = new Set<string>([
  // Trailer-shots gebruiken allemaal .jpg; webp-set bewust leeg.
]);

export function trailerBeeldVoorkeurExt(code: string): 'jpg' | 'webp' {
  return TRAILER_BEELD_WEBP.has(code) ? 'webp' : 'jpg';
}