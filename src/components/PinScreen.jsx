import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react'
import { formatINR } from '../lib/scamDetector'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', null, '0', 'del']

export default function PinScreen({ t, lang, amount, payee, forced, onBack, onPay }) {
  const [pin, setPin] = useState('')
  const complete = pin.length === 4

  const addDigit = (digit) => {
    setPin((current) => (current.length >= 4 ? current : current + digit))
  }
  const deleteDigit = () => setPin((current) => current.slice(0, -1))

  useEffect(() => {
    const onKeyDown = (event) => {
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault()
        addDigit(event.key)
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        deleteDigit()
      } else if (event.key === 'Enter' && pin.length === 4) {
        onPay(pin)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pin, onPay])

  return (
    <div className="flex min-h-svh flex-col">
      <div className="mx-auto w-full max-w-md px-5 pb-10 pt-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3 text-[12.5px] font-semibold text-ink-soft transition hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            {t('pinBack')}
          </button>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
            <Lock size={12} aria-hidden="true" />
            UPI Secure
          </span>
        </div>

        {forced && (
          <div className="animate-rise mt-4 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[12px] leading-snug text-amber-900">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            {t('pinForced')}
          </div>
        )}

        <div className="animate-rise mt-4 rounded-[2rem] border border-ink/10 bg-white p-5 shadow-xl shadow-brand/10">
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-brand">
              <ShieldCheck size={24} aria-hidden="true" />
            </span>
            <h1 className="mt-3 text-xl font-bold tracking-tight text-ink">{t('pinTitle')}</h1>
            <p className="mt-1 text-[12.5px] text-ink-soft">{t('pinSub')}</p>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-parchment px-4 py-3">
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {t('payeeLabel')}
              </p>
              <p className="truncate text-[14px] font-semibold text-ink">
                {payee?.[lang] || payee?.en}
              </p>
            </div>
            <p className="shrink-0 text-xl font-bold tabular-nums text-ink">{formatINR(amount)}</p>
          </div>

          <div
            className="mt-6 flex items-center justify-center gap-3.5"
            role="group"
            aria-label={t('pinDots')}
          >
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                aria-hidden="true"
                className={`grid h-11 w-11 place-items-center rounded-2xl border text-lg font-bold transition ${
                  pin.length > index
                    ? 'border-brand/30 bg-brand/5 text-brand'
                    : 'border-ink/10 bg-white text-transparent'
                }`}
              >
                ●
              </span>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {pin.length} / 4 {t('pinDots')}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {KEYS.map((key, index) => {
              if (key === null) return <span key={`blank-${index}`} aria-hidden="true" />
              if (key === 'del') {
                return (
                  <button
                    key="del"
                    type="button"
                    onClick={deleteDigit}
                    aria-label={t('pinDelete')}
                    className="grid h-13 min-h-13 place-items-center rounded-2xl border border-ink/10 bg-canvas/70 text-lg text-ink-soft transition hover:bg-canvas active:scale-95"
                  >
                    <span aria-hidden="true" className="text-xl">
                      ⌫
                    </span>
                  </button>
                )
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => addDigit(key)}
                  aria-label={key}
                  className="grid h-13 min-h-13 place-items-center rounded-2xl border border-ink/10 bg-white text-xl font-semibold text-ink shadow-sm transition hover:border-brand/30 hover:bg-emerald-50/50 active:scale-95"
                >
                  {key}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => onPay(pin)}
            disabled={!complete}
            className="mt-4 flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand text-[15px] font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink-soft/60 disabled:shadow-none"
          >
            {complete ? (
              `${t('pinPay')} ${formatINR(amount)}`
            ) : (
              <>
                <Lock size={15} aria-hidden="true" />
                {t('pinPay')}
              </>
            )}
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] leading-snug text-ink-soft/80">
          {t('trustNote')}
        </p>
      </div>
    </div>
  )
}
