import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  IndianRupee,
  Info,
} from 'lucide-react'
import { formatINR } from '../lib/scamDetector'

const LEVEL_BADGE = {
  safe: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  caution: 'border-amber-200 bg-amber-50 text-amber-800',
  high: 'border-rose-200 bg-rose-50 text-rose-800',
}

export default function AnalysisPanel({ t, lang, analysis, onContinue, dailyLimit }) {
  if (!analysis.transcript) return null

  const badgeLabel =
    analysis.level === 'high'
      ? t('highRiskBadge')
      : analysis.level === 'caution'
        ? t('cautionBadge')
        : t('safeBadge')

  return (
    <section className="animate-rise mt-4 rounded-3xl border border-ink/10 bg-white/85 p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-ink">
          {analysis.isPayment ? t('reviewTitle') : t('flagsTitle')}
        </h2>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            LEVEL_BADGE[analysis.level]
          }`}
        >
          {badgeLabel}
        </span>
      </div>

      {analysis.isPayment && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-ink/8 bg-parchment/80 p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white">
            <IndianRupee size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
              {t('payeeLabel')}
            </p>
            <p className="truncate text-[13.5px] font-semibold text-ink">
              {analysis.payee?.[lang] || analysis.payee?.en}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
              {t('amountLabel')}
            </p>
            <p className="text-lg font-bold tracking-tight text-ink">
              {formatINR(analysis.amount)}
            </p>
          </div>
        </div>
      )}

      <div className="mt-3">
        {analysis.flags.length > 0 ? (
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              {t('flagsTitle')}
            </p>
            <ul className="mt-2 space-y-2">
              {analysis.flags.map((flag) => {
                const positive = flag.id === 'safeMerchant'
                return (
                  <li key={flag.id} className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                        positive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'
                      }`}
                      aria-hidden="true"
                    >
                      {positive ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium leading-snug text-ink">
                        {t(`flag_${flag.id}`)}
                      </p>
                      {flag.terms?.length > 0 && (
                        <p className="mt-1 flex flex-wrap items-center gap-1 text-[10.5px] text-ink-soft">
                          <span className="uppercase tracking-wide">{t('heardTerms')}:</span>
                          {flag.terms.map((term) => (
                            <span
                              key={term}
                              className="rounded-md bg-canvas px-1.5 py-0.5 font-medium text-ink-soft"
                            >
                              {term.trim()}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-[12px] leading-snug text-emerald-900">
            <BadgeCheck size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            {t('flagsClear')}
          </p>
        )}
      </div>

      {analysis.isPayment ? (
        <>
          <button
            type="button"
            onClick={onContinue}
            className="mt-4 flex w-full items-center justify-between gap-2 rounded-2xl bg-brand px-4 py-3.5 text-left text-white shadow-lg shadow-brand/20 transition hover:bg-brand-deep"
          >
            <span className="text-[14px] font-semibold">{t('continuePin')}</span>
            <span className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-white/90">
                {formatINR(analysis.amount)}
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          </button>
          <p className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-snug text-ink-soft">
            <Info size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
            {analysis.level === 'safe' ? t('safeMerchantNote') : t('reviewHint')}
          </p>
          {dailyLimit && analysis.amount > dailyLimit && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-medium leading-snug text-amber-900">
              {t('aboveDailyLimit', { amount: formatINR(dailyLimit) })}
            </p>
          )}
        </>
      ) : (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2 text-[12px] leading-snug text-ink-soft">
          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t('noPayment')}
        </p>
      )}
    </section>
  )
}
