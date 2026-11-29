import { CheckCheck, CheckCircle2, Home, ShieldCheck } from 'lucide-react'
import { formatINR } from '../lib/scamDetector'

export default function ResultScreen({
  kind,
  t,
  lang,
  amount,
  payee,
  receipt,
  alertSent,
  contactName,
  onHome,
  onTryAgain,
}) {
  const success = kind === 'success'
  const payeeLabel = payee?.[lang] || payee?.en || '—'

  return (
    <div className="flex min-h-svh items-center justify-center px-5 py-10">
      <div className="animate-rise w-full max-w-sm">
        <div className="relative mx-auto grid h-24 w-24 place-items-center">
          <span
            className="absolute inset-0 rounded-full bg-emerald-100"
            aria-hidden="true"
          />
          <span
            className="absolute -inset-2 rounded-full border border-emerald-200/70"
            aria-hidden="true"
          />
          <span className="relative grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
            {success ? (
              <CheckCircle2 size={34} strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <ShieldCheck size={32} strokeWidth={2.2} aria-hidden="true" />
            )}
          </span>
        </div>

        <div className="mt-5 text-center">
          {!success && (
            <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-800">
              {t('cancelledBadge')}
            </span>
          )}
          <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight text-ink">
            {success ? t('successTitle') : t('cancelledTitle')}
          </h1>
          <p className="mx-auto mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-ink-soft">
            {success ? t('successSub') : alertSent ? t('cancelledSubAlert') : t('cancelledSub')}
          </p>
        </div>

        <div className="mt-6 rounded-3xl border border-ink/10 bg-white p-4 shadow-sm">
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              {payeeLabel}
            </p>
            <p
              className={`mt-1 text-3xl font-bold tracking-tight tabular-nums ${
                success ? 'text-ink' : 'text-ink-soft line-through decoration-2 decoration-rose-300'
              }`}
            >
              {formatINR(amount)}
            </p>
            {!success && (
              <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                {t('cancelledBadge')}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2 border-t border-dashed border-ink/10 pt-3 text-[12px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-soft">{t('paidTo')}</span>
              <span className="max-w-[60%] truncate text-right font-medium text-ink">
                {payeeLabel}
              </span>
            </div>
            {success && receipt && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">{t('upiRef')}</span>
                  <span className="font-mono text-[11px] font-medium text-ink">{receipt.ref}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">{t('paidOn')}</span>
                  <span className="text-right font-medium text-ink">{receipt.at}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {!success && alertSent && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11.5px] font-medium text-amber-900">
            <CheckCheck size={15} className="shrink-0" aria-hidden="true" />
            {t('alertSentTo', { name: contactName || t('trustRelation') })}
          </div>
        )}

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={onHome}
            className="flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-[14.5px] font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-deep"
          >
            <Home size={17} aria-hidden="true" />
            {t('home')}
          </button>
          {!success && (
            <button
              type="button"
              onClick={onTryAgain}
              className="flex h-11 w-full items-center justify-center rounded-2xl border border-ink/10 bg-white text-[13px] font-semibold text-ink-soft transition hover:text-ink"
            >
              {t('tryAgain')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
