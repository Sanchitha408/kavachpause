const THEME = {
  safe: {
    dot: 'bg-emerald-500',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    text: 'text-emerald-700',
    marker: 'bg-emerald-600 ring-emerald-100',
  },
  caution: {
    dot: 'bg-amber-500',
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    text: 'text-amber-700',
    marker: 'bg-amber-500 ring-amber-100',
  },
  high: {
    dot: 'bg-rose-500',
    badge: 'border-rose-200 bg-rose-50 text-rose-800',
    text: 'text-rose-700',
    marker: 'bg-rose-600 ring-rose-100',
  },
}

export default function RiskMeter({ analysis, t, busy }) {
  const level = analysis.level
  const theme = THEME[level] || THEME.safe
  const label =
    level === 'high' ? t('riskHigh') : level === 'caution' ? t('riskCaution') : t('riskSafe')
  const position = Math.min(97, Math.max(3, analysis.score))

  return (
    <section
      aria-label={t('riskTitle')}
      className="rounded-3xl border border-ink/10 bg-white/85 p-4 shadow-sm shadow-ink/5 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-soft sm:text-[11px]">
          {t('riskTitle')}
        </h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${theme.badge}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${theme.dot} ${
              analysis.level === 'high' ? 'animate-ping' : ''
            }`}
            aria-hidden="true"
          />
          {label}
        </span>
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <p
          className={`text-2xl font-bold leading-tight tracking-tight sm:text-[28px] ${theme.text}`}
          aria-hidden="true"
        >
          {label}
        </p>
        <p className="shrink-0 font-mono text-xs text-ink-soft">
          <span className={`text-base font-semibold ${theme.text}`}>{analysis.score}</span>/100
        </p>
      </div>

      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={analysis.score}
        aria-valuetext={label}
        aria-label={t('riskTitle')}
        className="relative mt-4 h-2.5 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
      >
        <span
          className={`risk-marker absolute -top-1.5 h-[22px] w-[22px] -translate-x-1/2 rounded-full ring-4 ${theme.marker}`}
          style={{ left: `${position}%` }}
          aria-hidden="true"
        />
      </div>

      <div className="mt-2 flex justify-between text-[10px] font-medium uppercase tracking-wide text-ink-soft/80">
        <span>{t('riskSafe')}</span>
        <span>{t('riskCaution')}</span>
        <span>{t('riskHigh')}</span>
      </div>

      <p className="mt-2 h-4 text-[11px] text-ink-soft" aria-live="polite">
        {busy ? t('riskChecking') : ''}
      </p>
    </section>
  )
}
