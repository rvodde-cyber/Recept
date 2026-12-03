import type { VerschilInfo } from './verschil';

export function VerschilRegel({ info }: { info: VerschilInfo }) {
  const cls =
    info.gunstig === true ? 'instrument-diff instrument-diff--beter' : info.gunstig === false
      ? 'instrument-diff instrument-diff--slechter'
      : 'instrument-diff instrument-diff--neutraal';
  return (
    <p className={cls} aria-hidden={false}>
      {info.zichtbaar}
      {info.gunstig !== null ? (
        <span className="sr-only">{info.gunstig ? ' beter' : ' slechter'}</span>
      ) : null}
    </p>
  );
}