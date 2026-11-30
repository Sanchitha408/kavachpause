import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  Lock,
  Mic,
  PhoneCall,
  PhoneOff,
  Send,
  ShieldAlert,
  Volume2,
} from 'lucide-react'
import { SPEECH_CODES, translate } from '../lib/i18n'
import { formatINR } from '../lib/scamDetector'
import {
  getRecognition,
  readCommand,
  speak,
  stopSpeaking,
  synthesisSupported,
} from '../lib/speech'

const TOTAL_SECONDS = 15
const RADIUS = 68
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const REASON_KEY = {
  scam: 'pauseReasonScam',
  dailyLimit: 'pauseReasonDailyLimit',
  newPayee: 'pauseReasonNewPayee',
}

export default function CoolDownShield({
  analysis,
  lang,
  t,
  reason = 'scam',
  contactName,
  alertSent,
  onCancel,
  onAlert,
  onContinue,
}) {
  const [left, setLeft] = useState(TOTAL_SECONDS)
  const [sending, setSending] = useState(false)
  const [commandState, setCommandState] = useState('idle')
  const [commandText, setCommandText] = useState('')
  const recognitionRef = useRef(null)
  const sendTimerRef = useRef(null)
  const unlocked = left <= 0

  // Spoken warning, in the selected language. Delayed a beat so React
  // StrictMode's dev-only effect replay does not clip or double the audio.
  useEffect(() => {
    const line = reason === 'scam' ? translate(lang, 'warningLine') : translate(lang, REASON_KEY[reason] || 'pauseReasonScam')
    const speechTimer = setTimeout(() => speak(line, lang), 160)
    return () => {
      clearTimeout(speechTimer)
      stopSpeaking()
      recognitionRef.current?.abort?.()
      clearTimeout(sendTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Live 15 second countdown.
  useEffect(() => {
    if (left <= 0) return undefined
    const timer = setTimeout(() => setLeft((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])

  const handleAlert = () => {
    if (alertSent || sending) return
    setSending(true)
    vibrateShort()
    sendTimerRef.current = setTimeout(() => {
      setSending(false)
      onAlert()
    }, 700)
  }

  const listenForCommand = () => {
    const recognition = getRecognition()
    if (!recognition) {
      setCommandState('off')
      return
    }
    stopSpeaking()
    setCommandText('')
    setCommandState('listening')
    recognition.lang = SPEECH_CODES[lang] || 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ')
        .trim()
      setCommandText(text)
      const command = readCommand(text)
      if (command === 'cancel') {
        setCommandState('done')
        onCancel()
      } else if (command === 'alert') {
        setCommandState('done')
        handleAlert()
      } else {
        setCommandState('nomatch')
      }
    }
    recognition.onerror = () => setCommandState('off')
    recognition.onend = () => {
      setCommandState((state) => (state === 'listening' ? 'nomatch' : state))
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setCommandState('off')
    }
  }

  const previewMessage = t('alertPreviewBody')
    .replace('{amount}', formatINR(analysis.amount))
    .replace('{payee}', analysis.payee?.[lang] || analysis.payee?.en || '—')

  return (
    <div
      className="shield-glow fixed inset-0 z-50 overflow-y-auto overflow-x-hidden text-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shield-title"
    >
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 pb-8 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30">
              <ShieldAlert size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
                {t('shieldLabel')}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-rose-200/90">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" aria-hidden="true" />
                {t('callActive')}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60">
            {t('highRiskBadge')}
          </span>
        </div>

        <div className="grid flex-1 items-start gap-6 py-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10">
          {/* Timer + spoken warning */}
          <div className="min-w-0 text-center lg:text-left">
            <h1
              id="shield-title"
              className="text-[30px] font-bold leading-[1.1] tracking-tight sm:text-4xl"
            >
              {t('cooldownTitle')}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/65 lg:mx-0">
              {reason === 'scam' ? t('cooldownSub') : t('pauseReasonHint')}
            </p>

            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:justify-start">
              <div
                className="relative h-40 w-40 shrink-0 sm:h-44 sm:w-44"
                role="timer"
                aria-label={`${left} ${t('secondsLeft')}`}
              >
                <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r={RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={RADIUS}
                    fill="none"
                    stroke={unlocked ? '#34d399' : '#fbbf24'}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={CIRCUMFERENCE * (1 - left / TOTAL_SECONDS)}
                    style={{ transition: 'stroke-dashoffset 1s linear, stroke 400ms ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    key={left}
                    className="tick text-6xl font-bold tabular-nums leading-none sm:text-[64px]"
                  >
                    {left}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    {t('secondsLeft')}
                  </span>
                </div>
              </div>

              <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left backdrop-blur-sm">
                <p className="text-[13px] font-medium italic leading-snug text-white/90">
                  “{reason === 'scam' ? t('warningLine') : t(REASON_KEY[reason] || 'pauseReasonScam')}”
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speak(reason === 'scam' ? t('warningLine') : t(REASON_KEY[reason] || 'pauseReasonScam'), lang)
                  }
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 transition hover:text-emerald-200"
                >
                  <Volume2 size={13} aria-hidden="true" />
                  {t('replayWarning')}
                </button>
                {!synthesisSupported() && (
                  <p className="mt-1 text-[10px] text-white/40">{t('voiceCommandOff')}</p>
                )}
              </div>
            </div>

            <div className="mt-5 hidden rounded-2xl border border-rose-400/20 bg-rose-500/10 p-3 text-left lg:block">
              <p className="flex items-center gap-2 text-[12px] leading-snug text-rose-100">
                <Lock size={13} className="shrink-0" aria-hidden="true" />
                {t('shieldFootnote')}
              </p>
            </div>
          </div>

          {/* Why + actions */}
          <div className="min-w-0">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
                {t('whyTitle')}
              </p>
              {reason !== 'scam' && (
                <p className="mt-2 rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-[12.5px] font-semibold leading-snug text-amber-100">
                  {t(REASON_KEY[reason] || 'pauseReasonScam')}
                </p>
              )}
              <ul className="mt-2.5 space-y-2">
                {(reason === 'scam' ? analysis.flags : []).map((flag) => (
                  <li key={flag.id} className="flex items-start gap-2">
                    <span
                      className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/20 text-rose-300"
                      aria-hidden="true"
                    >
                      <AlertTriangle size={11} />
                    </span>
                    <div>
                      <p className="text-[12.5px] leading-snug text-white/90">
                        {t(`flag_${flag.id}`)}
                      </p>
                      {flag.terms?.length > 0 && (
                        <p className="mt-0.5 text-[10.5px] text-white/45">
                          {t('heardTerms')}: {flag.terms.map((term) => term.trim()).join(', ')}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {analysis.isPayment && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-black/20 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/45">
                      {t('payeeLabel')}
                    </p>
                    <p className="truncate text-[12.5px] font-medium text-white/90">
                      {analysis.payee?.[lang] || analysis.payee?.en}
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-bold tabular-nums text-white">
                    {formatINR(analysis.amount)}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-400 px-4 text-[15px] font-bold text-emerald-950 shadow-lg shadow-emerald-900/40 transition hover:bg-emerald-300 active:scale-[0.99]"
              >
                <PhoneOff size={19} aria-hidden="true" />
                {t('cancelPayment')}
              </button>

              <button
                type="button"
                onClick={handleAlert}
                disabled={alertSent || sending}
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-amber-400 px-4 text-[15px] font-bold text-amber-950 shadow-lg shadow-amber-900/30 transition hover:bg-amber-300 active:scale-[0.99] disabled:cursor-default disabled:opacity-60 disabled:hover:bg-amber-400"
              >
                {alertSent ? (
                  <>
                    <CheckCheck size={19} aria-hidden="true" />
                    {t('alertSentTo', { name: contactName || t('trustRelation') })}
                  </>
                ) : (
                  <>
                    <Send size={18} aria-hidden="true" />
                    {sending ? t('alertSending') : t('alertFamily')}
                  </>
                )}
              </button>

              {alertSent && (
                <div className="animate-pop rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                  <div className="flex items-center justify-between gap-2 text-[9.5px] font-semibold uppercase tracking-[0.12em]">
                    <span className="text-white/55">
                      {t('alertPreviewTitleTo', { name: contactName || t('trustRelation') })}
                    </span>
                    <span className="text-emerald-300">{t('alertPreviewFooter')}</span>
                  </div>
                  <p className="mt-2 rounded-xl rounded-tl-sm bg-white/90 px-3 py-2 text-[12px] leading-snug text-ink">
                    {previewMessage}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onContinue}
                disabled={!unlocked}
                className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl border px-4 text-[13.5px] font-semibold transition ${
                  unlocked
                    ? 'border-transparent bg-white text-ink hover:bg-white/90'
                    : 'cursor-not-allowed border-white/10 bg-white/[0.04] text-white/35'
                }`}
              >
                {unlocked ? (
                  <ArrowRight size={16} aria-hidden="true" />
                ) : (
                  <Lock size={15} aria-hidden="true" />
                )}
                {t('continueAnyway')}
              </button>
              <p className="text-center text-[10.5px] text-white/45">
                {unlocked ? t('unlockReady') : t('unlockHint')}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href="tel:1930"
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2 text-[12px] font-bold text-white transition hover:border-white/35"
              >
                <PhoneCall size={14} aria-hidden="true" />
                1930
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-2 text-[12px] font-bold text-white transition hover:border-white/35"
              >
                cybercrime.gov.in
              </a>
            </div>

            <div className="mt-3 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={listenForCommand}
                disabled={commandState === 'listening'}
                className="mx-auto flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[11.5px] font-medium text-white/75 transition hover:border-white/30 hover:text-white disabled:opacity-60"
              >
                <Mic
                  size={14}
                  className={commandState === 'listening' ? 'animate-pulse text-emerald-300' : ''}
                  aria-hidden="true"
                />
                {commandState === 'listening' ? t('voiceCommandListening') : t('voiceCommand')}
              </button>
              {commandState === 'nomatch' && (
                <p className="mt-1.5 text-center text-[10.5px] text-amber-200/80">
                  {t('voiceCommandNoMatch')}
                </p>
              )}
              {commandState === 'off' && (
                <p className="mt-1.5 text-center text-[10.5px] text-white/50">
                  {t('voiceCommandOff')}
                </p>
              )}
              {commandText && commandState !== 'nomatch' && (
                <p className="mt-1.5 text-center text-[10.5px] text-white/50">
                  {t('voiceCommandHeard')}: “{commandText}”
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function vibrateShort() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(30)
    } catch {
      /* no-op */
    }
  }
}
