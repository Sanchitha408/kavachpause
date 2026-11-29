import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Mic, PhoneOff, RotateCcw, ShieldCheck, Users } from 'lucide-react'
import AppShell from '../components/AppShell'
import { useApp } from '../context/AppContext'
import { getRecognition, readCommand, recognitionSupported } from '../lib/speech'
import { speakSmart, stopAllSpeech } from '../lib/voiceio'

const TOTAL_ROUNDS = 3

export default function Practice() {
  const { t, lang, settings } = useApp()
  const navigate = useNavigate()
  const [stage, setStage] = useState('idle')
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const recognitionRef = useRef(null)

  const scripts = [t('practiceScript1'), t('practiceScript2'), t('practiceScript3')]
  const script = scripts[round] || scripts[0]

  useEffect(() => () => stopAllSpeech(), [])

  const playScript = useCallback(
    async (index) => {
      setRound(index)
      setHeard('')
      setStage('playing')
      await speakSmart(scripts[index], lang, settings)
      setStage('answer')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, settings],
  )

  const start = () => {
    setScore(0)
    playScript(0)
  }

  const recordAnswer = (answer) => {
    const command = readCommand(answer || '')
    const success = command === 'cancel' || command === 'alert'
    if (success) setScore((value) => value + 1)
    setStage(success ? 'good' : 'retry')
    setHeard(answer || '')
  }

  const listen = () => {
    const recognition = getRecognition()
    if (!recognition) {
      setHeard('')
      return
    }
    stopAllSpeech()
    recognition.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => setListening(true)
    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ')
        .trim()
      recordAnswer(text)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => {
      setListening(false)
      recognitionRef.current = null
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setListening(false)
    }
  }

  const next = () => {
    stopAllSpeech()
    if (round + 1 >= TOTAL_ROUNDS) {
      setStage('done')
      return
    }
    playScript(round + 1)
  }

  const badge =
    score === TOTAL_ROUNDS ? t('practiceBadgePerfect') : score >= 2 ? t('practiceBadgeGood') : t('practiceBadgeKeep')

  return (
    <AppShell>
      <div className="pt-2">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[30px]">
          {t('practiceTitle')}
        </h1>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{t('practiceLead')}</p>
        <p className="mt-1 inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-amber-900">
          {t('practiceFake')}
        </p>
      </div>

      <section className="mt-4 rounded-3xl border border-ink/10 bg-white/90 p-4 shadow-sm sm:p-6">
        {stage === 'idle' && (
          <div className="py-6 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-brand/10 text-brand">
              <ShieldCheck size={30} aria-hidden="true" />
            </span>
            <p className="mt-3 text-[15px] font-semibold text-ink">{t('practiceListen')}</p>
            <p className="mx-auto mt-1 max-w-xs text-[12px] leading-snug text-ink-soft">{t('practicePrompt')}</p>
            <button
              type="button"
              onClick={start}
              className="kp-btn mt-4 inline-flex min-h-14 items-center gap-2 rounded-2xl bg-brand px-6 text-[15px] font-bold text-white shadow-lg shadow-brand/25"
            >
              {t('practiceStart')}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        )}

        {stage !== 'idle' && stage !== 'done' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                {t('practiceRound', { current: round + 1, total: TOTAL_ROUNDS })}
              </p>
              <p className="text-[11px] font-bold text-brand">{score}/{TOTAL_ROUNDS}</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
              <span
                className="block h-full rounded-full bg-brand transition-all"
                style={{ width: `${((round + (stage === 'playing' ? 0.4 : 1)) / TOTAL_ROUNDS) * 100}%` }}
              />
            </div>

            <div className="mt-4 rounded-2xl border border-ink/10 bg-parchment p-3.5">
              <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wide text-rose-700">
                <PhoneOff size={14} aria-hidden="true" />
                {t('callBadge')}
              </div>
              <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink">“{script}”</p>
              {stage === 'playing' && (
                <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-brand">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
                  {t('practiceListen')}
                </p>
              )}
            </div>

            {stage === 'answer' && (
              <div className="mt-4">
                <p className="text-center text-[14px] font-semibold text-ink">{t('practicePrompt')}</p>
                <button
                  type="button"
                  onClick={listen}
                  disabled={listening || !recognitionSupported()}
                  className="kp-btn mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[15px] font-bold text-white shadow-lg shadow-brand/20 disabled:opacity-60"
                >
                  <Mic size={19} aria-hidden="true" />
                  {listening ? t('micListening') : t('practiceHear')}
                </button>
                {!recognitionSupported() && (
                  <p className="mt-2 text-center text-[11px] text-ink-soft">{t('practiceUnsupported')}</p>
                )}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => recordAnswer('stop')}
                    className="min-h-12 rounded-2xl border border-ink/15 bg-white px-2 text-[12.5px] font-bold text-ink"
                  >
                    {t('practiceStopBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => recordAnswer('alert family')}
                    className="min-h-12 rounded-2xl border border-ink/15 bg-white px-2 text-[12.5px] font-bold text-ink"
                  >
                    {t('practiceAlertBtn')}
                  </button>
                </div>
              </div>
            )}

            {(stage === 'good' || stage === 'retry') && (
              <div className="mt-4">
                <div
                  className={`rounded-2xl p-3.5 text-[14px] font-semibold ${
                    stage === 'good' ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  {stage === 'good' ? t('practiceGood') : t('practiceTryAgain')}
                </div>
                {heard && (
                  <p className="mt-2 text-[11.5px] text-ink-soft">
                    {t('voiceCommandHeard')}: “{heard}”
                  </p>
                )}
                <button
                  type="button"
                  onClick={next}
                  className="kp-btn mt-3 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[14px] font-bold text-white"
                >
                  {round + 1 >= TOTAL_ROUNDS ? t('practiceFinish') : t('next')}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}

        {stage === 'done' && (
          <div className="py-4 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-emerald-100 text-emerald-700">
              <ShieldCheck size={30} aria-hidden="true" />
            </span>
            <p className="mt-3 text-[19px] font-bold text-ink">{badge}</p>
            <p className="mt-1 text-[14px] text-ink-soft">
              {t('practiceScore', { score, total: TOTAL_ROUNDS })}
            </p>
            <div className="mt-1.5 flex justify-center gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_ROUNDS }).map((_, index) => (
                <span
                  key={index}
                  className={`h-2.5 w-8 rounded-full ${index < score ? 'bg-emerald-500' : 'bg-ink/15'}`}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={start}
                className="kp-btn inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-brand px-5 text-[14px] font-bold text-white"
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t('practiceAgain')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-ink/15 bg-white px-5 text-[14px] font-semibold text-ink"
              >
                <Users size={16} aria-hidden="true" />
                {t('navDashboard')}
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="mt-3 text-center text-[11px] leading-snug text-ink-soft/80">{t('practiceFake')}</p>
    </AppShell>
  )
}
