import { useCallback, useEffect, useRef, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import Header from './components/Header'
import RiskMeter from './components/RiskMeter'
import VoiceCard from './components/VoiceCard'
import DemoCalls from './components/DemoCalls'
import AnalysisPanel from './components/AnalysisPanel'
import CoolDownShield from './components/CoolDownShield'
import PinScreen from './components/PinScreen'
import ResultScreen from './components/ResultScreen'
import { SPEECH_CODES, translate } from './lib/i18n'
import { analyzeTranscript } from './lib/scamDetector'
import { getRecognition, recognitionSupported, stopSpeaking, vibrate } from './lib/speech'

const EMPTY_ANALYSIS = analyzeTranscript('')

export default function App() {
  const [lang, setLang] = useState('en')
  const [phase, setPhase] = useState('home')
  const [transcript, setTranscript] = useState('')
  const [analysis, setAnalysis] = useState(EMPTY_ANALYSIS)
  const [listening, setListening] = useState(false)
  const [simulatingId, setSimulatingId] = useState(null)
  const [alertSent, setAlertSent] = useState(false)
  const [forced, setForced] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const [micError, setMicError] = useState(null)
  const [micSupported] = useState(() => recognitionSupported())

  const recognitionRef = useRef(null)
  const simulationRef = useRef(null)
  const routeRef = useRef(null)
  const routedRef = useRef(false)
  const simulatingRef = useRef(false)

  const t = useCallback((key) => translate(lang, key), [lang])

  useEffect(() => {
    document.documentElement.lang = SPEECH_CODES[lang] || 'en-IN'
  }, [lang])

  const clearTimers = useCallback(() => {
    clearTimeout(simulationRef.current)
    clearTimeout(routeRef.current)
    simulationRef.current = null
    routeRef.current = null
    simulatingRef.current = false
    setSimulatingId(null)
  }, [])

  const stopRecognition = useCallback(() => {
    const recognition = recognitionRef.current
    recognitionRef.current = null
    if (recognition) {
      try {
        recognition.abort()
      } catch {
        /* no-op */
      }
    }
    setListening(false)
  }, [])

  useEffect(
    () => () => {
      clearTimeout(simulationRef.current)
      clearTimeout(routeRef.current)
      stopRecognizingSilently(recognitionRef.current)
      stopSpeaking()
    },
    [],
  )

  const openShield = useCallback(() => {
    stopSpeaking()
    stopRecognition()
    setAlertSent(false)
    setForced(false)
    setPhase('shield')
    vibrate([80, 60, 80])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [stopRecognition])

  const routeResult = useCallback(
    (result) => {
      if (result.level === 'high') {
        routeRef.current = setTimeout(() => openShield(), 650)
      }
    },
    [openShield],
  )

  const resetSession = useCallback(() => {
    clearTimers()
    stopRecognition()
    stopSpeaking()
    setTranscript('')
    setAnalysis(EMPTY_ANALYSIS)
    setAlertSent(false)
    setForced(false)
    setReceipt(null)
    setMicError(null)
    setPhase('home')
    routedRef.current = false
  }, [clearTimers, stopRecognition])

  const startListening = useCallback(() => {
    const recognition = getRecognition()
    setMicError(null)
    if (!recognition) {
      setMicError('unsupported')
      return
    }

    clearTimers()
    stopSpeaking()
    setAlertSent(false)
    setForced(false)
    setPhase('home')
    setTranscript('')
    setAnalysis(EMPTY_ANALYSIS)
    routedRef.current = false

    recognition.lang = SPEECH_CODES[lang] || 'en-IN'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    let heard = false

    recognition.onstart = () => setListening(true)

    recognition.onresult = (event) => {
      let text = ''
      for (let index = 0; index < event.results.length; index += 1) {
        text += ` ${event.results[index][0].transcript}`
      }
      text = text.replace(/\s+/g, ' ').trim()
      if (!text) return

      heard = true
      const live = analyzeTranscript(text)
      setTranscript(text)
      setAnalysis(live)

      const last = event.results[event.results.length - 1]
      if (last?.isFinal && !routedRef.current) {
        routedRef.current = true
        routeResult(live)
      }
    }

    recognition.onerror = (event) => {
      setListening(false)
      if (event.error === 'no-speech') setMicError('no-speech')
      else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError('blocked')
      } else if (event.error !== 'aborted') {
        setMicError('error')
      }
    }

    recognition.onend = () => {
      setListening(false)
      recognitionRef.current = null
      if (!heard) setMicError((current) => current || 'no-speech')
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setListening(false)
      setMicError('error')
    }
  }, [clearTimers, lang, routeResult])

  const handleMic = () => {
    if (listening) {
      stopRecognition()
      return
    }
    startListening()
  }

  const runDemo = (demo) => {
    if (simulatingRef.current) return
    clearTimers()
    stopRecognition()
    stopSpeaking()
    setPhase('home')
    setAlertSent(false)
    setForced(false)
    setReceipt(null)
    setMicError(null)
    setTranscript('')
    setAnalysis(EMPTY_ANALYSIS)
    setSimulatingId(demo.id)
    simulatingRef.current = true
    routedRef.current = false

    const words = demo.text.split(' ')
    let index = 0

    const step = () => {
      index += 1
      const partial = words.slice(0, index).join(' ')
      setTranscript(partial)
      setAnalysis(analyzeTranscript(partial))

      if (index < words.length) {
        simulationRef.current = setTimeout(step, 62)
        return
      }

      simulatingRef.current = false
      setSimulatingId(null)
      const finalResult = analyzeTranscript(demo.text)
      setAnalysis(finalResult)
      if (finalResult.level === 'high') {
        routeRef.current = setTimeout(() => openShield(), 750)
      }
    }

    simulationRef.current = setTimeout(step, 280)
  }

  const changeLanguage = (next) => {
    if (next === lang) return
    if (listening) stopRecognition()
    stopSpeaking()
    setMicError(null)
    setLang(next)
  }

  const requestPin = () => {
    if (analysis.level === 'high') {
      openShield()
      return
    }
    setForced(false)
    setPhase('pin')
    window.scrollTo({ top: 0 })
  }

  const handleCancel = () => {
    stopSpeaking()
    setPhase('cancelled')
    vibrate([40, 50, 90])
    window.scrollTo({ top: 0 })
  }

  const handleContinueAnyway = () => {
    setForced(true)
    setPhase('pin')
    window.scrollTo({ top: 0 })
  }

  const handlePay = () => {
    const now = new Date()
    setReceipt({
      ref: `4${Math.floor(10000000000 + Math.random() * 89999999999)}`,
      at: now.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    })
    setPhase('success')
    vibrate(35)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-svh">
      <Header lang={lang} onLangChange={changeLanguage} t={t} />

      {phase === 'pin' ? (
        <PinScreen
          t={t}
          lang={lang}
          amount={analysis.amount}
          payee={analysis.payee}
          forced={forced}
          onBack={() => setPhase('home')}
          onPay={handlePay}
        />
      ) : phase === 'success' || phase === 'cancelled' ? (
        <ResultScreen
          kind={phase}
          t={t}
          lang={lang}
          amount={analysis.amount}
          payee={analysis.payee}
          receipt={receipt}
          alertSent={alertSent}
          onHome={resetSession}
          onTryAgain={resetSession}
        />
      ) : (
        <main className="mx-auto w-full max-w-2xl px-4 pb-10 pt-5 sm:px-6 sm:pt-7">
          <div className="text-center">
            <h1 className="text-[30px] font-bold leading-[1.06] tracking-tight text-ink sm:text-[38px]">
              {t('heroTitle')}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-ink-soft sm:text-[13.5px]">
              {t('heroSub')}
            </p>
          </div>

          <div className="mt-4 sm:mt-5">
            <RiskMeter analysis={analysis} t={t} busy={listening || Boolean(simulatingId)} />
          </div>

          <div className="mt-3 sm:mt-4">
            <VoiceCard
              t={t}
              listening={listening}
              simulating={Boolean(simulatingId)}
              supported={micSupported}
              error={micError}
              transcript={transcript}
              onMic={handleMic}
            />
          </div>

          <DemoCalls t={t} onPick={runDemo} activeId={simulatingId} />

          <AnalysisPanel t={t} lang={lang} analysis={analysis} onContinue={requestPin} />

          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-brand/25 bg-white/55 px-3.5 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-400 text-[13px] font-bold text-amber-950">
              P
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {t('trustTitle')}
              </p>
              <p className="truncate text-[12.5px] font-semibold text-ink">{t('trustRelation')}</p>
            </div>
            <p className="hidden max-w-44 text-right text-[10px] leading-snug text-ink-soft sm:block">
              {t('trustNote')}
            </p>
            <ShieldCheck size={18} className="shrink-0 text-brand" aria-hidden="true" />
          </div>

          <footer className="mt-7 border-t border-ink/10 pt-4 text-center">
            <p className="text-[10.5px] font-medium text-ink-soft">{t('footerBuilt')}</p>
            <p className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[10px] text-ink-soft/70">
              <ShieldCheck size={11} aria-hidden="true" />
              {t('footerStack')}
            </p>
          </footer>
        </main>
      )}

      {phase === 'shield' && (
        <CoolDownShield
          analysis={analysis}
          lang={lang}
          t={t}
          alertSent={alertSent}
          onCancel={handleCancel}
          onAlert={() => setAlertSent(true)}
          onContinue={handleContinueAnyway}
        />
      )}
    </div>
  )
}

function stopRecognizingSilently(recognition) {
  if (!recognition) return
  try {
    recognition.abort()
  } catch {
    /* no-op */
  }
}
