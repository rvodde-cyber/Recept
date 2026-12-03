import { PERIOD_THEMES, type PeriodKey } from '../../../themes/periods';

export function InstrumentPanelHead({
  periodKey,
  badge,
}: {
  periodKey: PeriodKey;
  badge: 'LIVE' | 'UITKOMST';
}) {
  const t = PERIOD_THEMES[periodKey];
  return (
    <div className="ph instrument-ph">
      <h2>{t.dashboardLabel}</h2>
      <span
        className={
          badge === 'LIVE'
            ? 'live instrument-badge instrument-badge--live'
            : 'instrument-badge instrument-badge--uitkomst'
        }
      >
        {badge}
      </span>
    </div>
  );
}