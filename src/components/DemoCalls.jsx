import { Loader2, QrCode, ShieldAlert, ShoppingBag, Zap } from 'lucide-react'
import { DEMO_CALLS } from '../lib/scamDetector'

const ICONS = {
  ShieldAlert,
  Zap,
  QrCode,
  ShoppingBag,
}

const TONES = {
  high: {
    icon: 'bg-rose-50 text-rose-600 group-hover:bg-rose-100',
    badge: 'bg-rose-100 text-rose-700',
  },
  safe: {
    icon: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100',
    badge: 'bg-emerald-100 text-emerald-700',
  },
}

export default function DemoCalls({ t, onPick, activeId }) {
  return (
    <section className="mt-4 rounded-3xl border border-ink/10 bg-white/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-[13px] font-semibold text-ink">{t('simTitle')}</h2>
        <p className="text-[10px] uppercase tracking-[0.12em] text-ink-soft">{t('simHint')}</p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {DEMO_CALLS.map((demo) => {
          const Icon = ICONS[demo.icon] || ShieldAlert
          const tone = TONES[demo.risk] || TONES.high
          const active = activeId === demo.id
          return (
            <button
              key={demo.id}
              type="button"
              onClick={() => onPick(demo)}
              disabled={Boolean(activeId)}
              className={`group flex items-start gap-2.5 rounded-2xl border p-2.5 text-left transition duration-200 disabled:cursor-wait ${
                active
                  ? 'border-brand/40 bg-white shadow-md shadow-brand/10'
                  : 'border-ink/10 bg-white/90 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md disabled:hover:translate-y-0'
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition ${tone.icon}`}
              >
                {active ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Icon size={16} aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="text-[12px] font-semibold text-ink">{t(demo.titleKey)}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${tone.badge}`}
                  >
                    {demo.risk === 'high' ? t('demoHigh') : t('demoSafe')}
                  </span>
                </span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-soft">
                  “{demo.text}”
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
