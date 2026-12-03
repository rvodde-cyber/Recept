import type { VerschilInfo } from './verschil';
import { verschilStripZichtbaar } from './verschil';

export function VerschilRegel({ info }: { info: VerschilInfo }) {
  const cls =
    info.gunstig === true ? 'instrument-diff instrument-diff--beter' : info.gunstig === false
      ? 'instrument-diff instrument-diff--slechter'
      : 'instrument-diff instrument-diff--neutraal';
  const strip = verschilStripZichtbaar(info);
  return (
    <p className={cls} aria-hidden={false}>
      <span className="instrument-diff__full">{info.zichtbaar}</span>
      <span className="instrument-diff__strip">
        {strip.line}
        {strip.sub ? <span className="instrument-diff__strip-sub">{strip.sub}</span> : null}
      </span>
      {info.gunstig !== null ? (
        <span className="sr-only">{info.gunstig ? ' beter' : ' slechter'}</span>
      ) : null}
    </p>
  );
}