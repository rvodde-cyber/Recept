import type { ReactNode } from 'react';
import { PERIOD_THEMES, type PeriodKey } from '../../themes/periods';

type Props = {
  periodKey: PeriodKey;
  children: ReactNode;
  className?: string;
  hideMeta?: boolean;
};

/** Past dashboardkleuren en widget-label per tijdperk toe. */
export function PeriodThemeScope({ periodKey, children, className, hideMeta }: Props) {
  const t = PERIOD_THEMES[periodKey];
  return (
    <div
      className={className ? `period-scope ${className}` : 'period-scope'}
      style={
        {
          '--period-bg': t.colors.bg,
          '--period-panel': t.colors.panel,
          '--period-accent': t.colors.accent,
          '--period-text': t.colors.text,
          '--period-muted': t.colors.muted,
          '--period-success': t.colors.success,
          '--period-danger': t.colors.danger,
          '--period-ui-font': t.fonts.ui,
          '--period-data-font': t.fonts.data,
          '--font-display': t.fonts.display,
          '--font-hand': t.fonts.hand,
          '--font-ui': t.fonts.ui,
          '--font-data': t.fonts.data,
        } as React.CSSProperties
      }
    >
      {hideMeta ? null : (
        <>
          <p className="period-label">{t.dashboardLabel}</p>
          <p className="period-widgets" aria-hidden="true">
            {t.widgets.join(' · ')}
          </p>
        </>
      )}
      {children}
    </div>
  );
}
