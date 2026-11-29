import { Mic, MicOff, Square } from 'lucide-react'

const BARS = [0.45, 0.8, 0.6, 1, 0.7, 0.95, 0.5, 0.85, 0.4]

function Waveform() {
  return (
    <span className="flex h-14 items-center gap-1.5" aria-hidden="true">
      {BARS.map((height, index) => (
        <span
          key={index}
          className="wave-bar w-1.5 rounded-full bg-white/90"
          style={{
            height: `${height * 100}%`,
            animationDelay: `${index * 90}ms`,
            animationDuration: `${900 + (index % 3) * 160}ms`,
          }}
        />
      ))}
    </span>
  )
}

export default function VoiceCard({
  t,
  listening,
  simulating,
  supported,
  error,
  transcript,
  onMic,
}) {
  const active = listening || simulating
  const status = listening ? t('micListening') : simulating ? t('heardTyping') : t('micIdle')
  const errorKey =
    error === 'no-speech'
      ? 'micError'
      : error === 'blocked'
        ? 'micBlocked'
        : error === 'unsupported'
          ? 'micUnsupported'
          : error
            ? 'micError'
            : null

  return (
    <section className="animate-rise relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white/90 px-4 pb-4 pt-5 shadow-xl shadow-brand/5 sm:px-6 sm:pb-5">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(13,107,88,0.12),transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative flex justify-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
          <Mic size={12} aria-hidden="true" />
          {t('tagline')}
        </span>
      </div>

      <div className="relative mx-auto mt-5 grid h-44 w-44 place-items-center sm:h-48 sm:w-48">
        {listening && (
          <>
            <span className="mic-ring pointer-events-none absolute inset-0 rounded-full border-2 border-brand/30" />
            <span className="mic-ring pointer-events-none absolute inset-0 rounded-full border-2 border-brand/25" />
            <span className="mic-ring pointer-events-none absolute inset-0 rounded-full border-2 border-brand/20" />
          </>
        )}
        <button
          type="button"
          onClick={onMic}
          disabled={simulating}
          aria-label={status}
          aria-pressed={listening}
          className={`mic-core group relative z-10 grid h-36 w-36 place-items-center rounded-full text-white transition duration-300 sm:h-40 sm:w-40 ${
            listening ? 'scale-[1.02]' : 'hover:-translate-y-0.5 hover:shadow-2xl'
          } disabled:cursor-wait disabled:opacity-70`}
        >
          {listening ? (
            <span className="relative flex flex-col items-center gap-2">
              <Waveform />
              <Square size={18} fill="currentColor" aria-hidden="true" />
            </span>
          ) : simulating ? (
            <span className="flex flex-col items-center gap-2">
              <Waveform />
            </span>
          ) : (
            <span className="flex flex-col items-center gap-1.5">
              <Mic size={54} strokeWidth={1.7} aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                Tap
              </span>
            </span>
          )}
        </button>
      </div>

      <p className="relative mt-5 text-center text-[17px] font-semibold leading-snug tracking-tight text-ink sm:text-lg">
        {status}
      </p>
      <p className="relative mt-1 text-center text-[12px] text-ink-soft">{t('micHint')}</p>

      <div className="relative mt-5 rounded-2xl border border-ink/8 bg-parchment/85 p-3.5 text-left sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            {t('heardTitle')}
          </p>
          {active && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-brand">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" aria-hidden="true" />
              live
            </span>
          )}
        </div>
        <p
          aria-live="polite"
          className={`mt-1.5 min-h-14 text-[16px] leading-snug sm:text-[17px] ${
            transcript ? 'text-ink' : 'text-ink-soft/60'
          } ${active ? 'caret' : ''}`}
        >
          {transcript || t('heardEmpty')}
        </p>
      </div>

      {(!supported || errorKey) && (
        <p className="relative mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-left text-[12px] leading-snug text-amber-900">
          <MicOff size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t(errorKey || 'micUnsupported')}
        </p>
      )}
    </section>
  )
}
