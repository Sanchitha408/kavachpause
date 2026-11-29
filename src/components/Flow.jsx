import { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, Loader2, Volume2 } from 'lucide-react'
import RiskMeter from './RiskMeter'
import VoiceCard from './VoiceCard'
import DemoCalls from './DemoCalls'
import AnalysisPanel from './AnalysisPanel'
import CoolDownShield from './CoolDownShield'
import PinScreen from './PinScreen'
import ResultScreen from './ResultScreen'
import { SPEECH_CODES } from '../lib/i18n'
import { analyzeTranscript } from '../lib/scamDetector'
import { getRecognition, recognitionSupported, stopSpeaking, vibrate } from '../lib/speech'
import { speakSmart, startRecording, stopAllSpeech } from '../lib/voiceio'
import { assistantApi, activityApi } from '../lib/api'
import { detectClaim } from '../lib/officialNumbers'
import { useApp } from '../context/AppContext'

const EMPTY_ANALYSIS = analyzeTranscript('')

const THRESHOLDS = {
  low: { high: 75, caution: 35 },
  normal: { high: 60, caution: 25 },
  high: { high: 45, caution: 18 },
}

/** Re-grade the local detector score with the user's sensitivity setting. */
function applySensitivity(result, sensitivity) {
  const { high, caution } = THRESHOLDS[sensitivity] || THRESHOLDS.normal
  const level = result.score >= high ? 'high' : result.score >= caution ? 'caution' : 'safe'
  return { ...result, level }
}

export default function Flow({ contacts = [], onActivityChange, onClaimDetected, assistantName = 'Kavach' }) {
  const { lang, t, settings, user } = useApp()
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
  const [pauseReason, setPauseReason] = useState('scam')
  const [assistant, setAssistant] = useState(null)
  const [voiceProvider, setVoiceProvider] = useState('browser')

  const recognitionRef = useRef(null)
  const recorderRef = useRef(null)
  const simulationRef = useRef(null)
  const routeRef = useRef(null)
  const finalHandledRef = useRef(false)
  const checkSavedRef = useRef(false)
  const simulatingRef = useRef(false)
  const langRef = useRef(lang)
  const replyLangRef = useRef(lang)
  const startListeningRef = useRef(null)

  const primary = contacts.find((contact) => contact.isPrimary) || contacts[0] || null
  const contactName = primary?.name || t('trustRelation')

  useEffect(() => {
    langRef.current = lang
    replyLangRef.current = lang
  }, [lang])

  useEffect(() => {
    let alive = true
    assistantApi
      .status()
      .then((data) => {
        if (alive && data?.voice?.provider === 'sarvam') setVoiceProvider('sarvam')
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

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
    if (recorderRef.current) {
      recorderRef.current.cancel?.()
      recorderRef.current = null
    }
    setListening(false)
  }, [])

  useEffect(
    () => () => {
      clearTimeout(simulationRef.current)
      clearTimeout(routeRef.current)
      stopRecognizingSilently(recognitionRef.current)
      stopAllSpeech()
    },
    [],
  )

  const openShield = useCallback(
    (reason = 'scam') => {
      stopAllSpeech()
      stopRecognition()
      setAlertSent(false)
      setForced(false)
      setPauseReason(reason)
      setPhase('shield')
      vibrate([80, 60, 80])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [stopRecognition],
  )

  const askAssistant = useCallback(
    async (question, replyLang) => {
      setAssistant({ question, reply: '', thinking: true, source: null })
      try {
        const data = await assistantApi.chat(question, replyLang)
        setAssistant({ question, reply: data.reply, thinking: false, source: data.source })
        speakSmart(data.reply, replyLang, settings)
      } catch {
        const message = t('assistantError')
        setAssistant({ question, reply: message, thinking: false, source: 'error' })
        speakSmart(message, replyLang, settings)
      }
    },
    [settings, t],
  )

  const recordCheck = useCallback(
    async (result, text) => {
      if (!user || checkSavedRef.current) return
      checkSavedRef.current = true
      try {
        await activityApi.recordCheck({
          transcript: text,
          level: result.level,
          score: result.score,
          category: result.category,
          amount: result.amount,
          payee: result.payee?.en,
        })
        onActivityChange?.()
      } catch {
        /* offline: the local check still ran */
      }
    },
    [onActivityChange, user],
  )

  const handleFinalTranscript = useCallback(
    (text, detectedLang) => {
      const result = applySensitivity(analyzeTranscript(text), settings.sensitivity)
      setTranscript(text)
      setAnalysis(result)
      recordCheck(result, text)

      if (result.level === 'high') {
        routeRef.current = setTimeout(() => openShield('scam'), 650)
        return
      }
      if (result.isPayment) return

      const claim = detectClaim(text)
      if (claim) onClaimDetected?.(claim)

      replyLangRef.current = detectedLang || langRef.current
      askAssistant(text, replyLangRef.current)
    },
    [askAssistant, onClaimDetected, openShield, recordCheck, settings.sensitivity],
  )

  const finishRecording = useCallback(
    async (blob) => {
      setListening(false)
      try {
        const data = await assistantApi.stt(blob, langRef.current)
        if (!data?.transcript) {
          setMicError('no-speech')
          return
        }
        setMicError(null)
        const nextLang = data.language || langRef.current
        handleFinalTranscript(data.transcript, nextLang)
      } catch {
        setMicError('error')
      }
    },
    [handleFinalTranscript],
  )

  const startListening = useCallback(async () => {
    clearTimers()
    stopAllSpeech()
    setAlertSent(false)
    setForced(false)
    setPhase('home')
    setAssistant(null)
    setMicError(null)

    if (voiceProvider === 'sarvam') {
      try {
        const recorder = await startRecording()
        recorderRef.current = recorder
        setListening(true)
        setTranscript('')
        setAnalysis(EMPTY_ANALYSIS)
        finalHandledRef.current = false
        checkSavedRef.current = false
      } catch {
        setMicError('blocked')
      }
      return
    }

    const recognition = getRecognition()
    if (!recognition) {
      setMicError('unsupported')
      return
    }

    setTranscript('')
    setAnalysis(EMPTY_ANALYSIS)
    finalHandledRef.current = false
    checkSavedRef.current = false

    recognition.lang = SPEECH_CODES[langRef.current] || 'en-IN'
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
      setTranscript(text)
      setAnalysis(applySensitivity(analyzeTranscript(text), settings.sensitivity))

      const last = event.results[event.results.length - 1]
      if (last?.isFinal && !finalHandledRef.current) {
        finalHandledRef.current = true
        handleFinalTranscript(text)
      }
    }

    recognition.onerror = (event) => {
      setListening(false)
      if (event.error === 'no-speech') setMicError('no-speech')
      else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setMicError('blocked')
      else if (event.error !== 'aborted') setMicError('error')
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
  }, [clearTimers, handleFinalTranscript, settings.sensitivity, voiceProvider])

  useEffect(() => {
    startListeningRef.current = startListening
  }, [startListening])

  useEffect(() => {
    const onWake = () => {
      setTimeout(() => startListeningRef.current?.(), 600)
    }
    window.addEventListener('kp:wake', onWake)
    return () => window.removeEventListener('kp:wake', onWake)
  }, [])

  const handleMic = async () => {
    if (listening) {
      if (recorderRef.current) {
        const recorder = recorderRef.current
        recorderRef.current = null
        const blob = await recorder.stop()
        await finishRecording(blob)
      } else {
        stopRecognition()
      }
      return
    }
    startListening()
  }

  const runDemo = useCallback(
    (demo) => {
      if (simulatingRef.current) return
      clearTimers()
      stopRecognition()
      stopAllSpeech()
      setPhase('home')
      setAlertSent(false)
      setForced(false)
      setReceipt(null)
      setMicError(null)
      setAssistant(null)
      setTranscript('')
      setAnalysis(EMPTY_ANALYSIS)
      setSimulatingId(demo.id)
      simulatingRef.current = true
      finalHandledRef.current = false
      checkSavedRef.current = false

      const words = demo.text.split(' ')
      let index = 0

      const step = () => {
        index += 1
        const partial = words.slice(0, index).join(' ')
        setTranscript(partial)
        setAnalysis(applySensitivity(analyzeTranscript(partial), settings.sensitivity))

        if (index < words.length) {
          simulationRef.current = setTimeout(step, 62)
          return
        }

        simulatingRef.current = false
        setSimulatingId(null)
        const finalResult = applySensitivity(analyzeTranscript(demo.text), settings.sensitivity)
        setAnalysis(finalResult)
        recordCheck(finalResult, demo.text)
        if (finalResult.level === 'high') {
          routeRef.current = setTimeout(() => openShield('scam'), 750)
        }
      }

      simulationRef.current = setTimeout(step, 280)
    },
    [clearTimers, openShield, recordCheck, settings.sensitivity, stopRecognition],
  )

  const resetSession = useCallback(() => {
    clearTimers()
    stopRecognition()
    stopAllSpeech()
    setTranscript('')
    setAnalysis(EMPTY_ANALYSIS)
    setAlertSent(false)
    setForced(false)
    setReceipt(null)
    setMicError(null)
    setAssistant(null)
    setPauseReason('scam')
    setPhase('home')
    finalHandledRef.current = false
    checkSavedRef.current = false
    onActivityChange?.()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [clearTimers, onActivityChange, stopRecognition])

  const requestPin = async () => {
    if (analysis.level === 'high') {
      openShield('scam')
      return
    }
    setForced(false)
    try {
      const decision = await activityApi.decidePayment(analysis.amount || 0, analysis.payee?.en || '')
      if (decision.requiresPause) {
        openShield(decision.reason || 'dailyLimit')
        return
      }
    } catch {
      /* if the check fails, the normal review screen is still safe */
    }
    setPhase('pin')
    window.scrollTo({ top: 0 })
  }

  const recordPayment = async (status) => {
    if (!analysis.amount) return
    try {
      await activityApi.recordPayment({
        amount: analysis.amount,
        payee: analysis.payee?.en || '',
        status,
      })
      onActivityChange?.()
    } catch {
      /* no-op */
    }
  }

  const handleCancel = async () => {
    stopAllSpeech()
    await recordPayment('cancelled')
    setPhase('cancelled')
    vibrate([40, 50, 90])
    window.scrollTo({ top: 0 })
  }

  const handleContinueAnyway = () => {
    stopAllSpeech()
    setForced(true)
    setPhase('pin')
    window.scrollTo({ top: 0 })
  }

  const handlePay = async () => {
    const now = new Date()
    setReceipt({
      ref: `4${Math.floor(10000000000 + Math.random() * 89999999999)}`,
      at: now.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    })
    await recordPayment('paid')
    setPhase('success')
    vibrate(35)
    window.scrollTo({ top: 0 })
  }

  if (phase === 'pin') {
    return (
      <PinScreen
        t={t}
        lang={lang}
        amount={analysis.amount}
        payee={analysis.payee}
        forced={forced}
        onBack={() => setPhase('home')}
        onPay={handlePay}
      />
    )
  }

  if (phase === 'success' || phase === 'cancelled') {
    return (
      <ResultScreen
        kind={phase}
        t={t}
        lang={lang}
        amount={analysis.amount}
        payee={analysis.payee}
        receipt={receipt}
        alertSent={alertSent}
        contactName={primary?.name}
        onHome={resetSession}
        onTryAgain={resetSession}
      />
    )
  }

  return (
    <div>
      <div className="text-center">
        <h1 className="text-[26px] font-bold leading-[1.06] tracking-tight text-ink sm:text-[32px]">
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
          supported={micSupported || voiceProvider === 'sarvam'}
          error={micError}
          transcript={transcript}
          onMic={handleMic}
        />
      </div>

      <p className="mt-2 text-center text-[11px] text-ink-soft/80">{t('askHint')}</p>

      <DemoCalls t={t} onPick={runDemo} activeId={simulatingId} />

      {assistant && (
        <section
          aria-live="polite"
          className="animate-rise mt-4 rounded-3xl border border-brand/20 bg-white/90 p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
              <Bot size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                {t('assistantSays', { name: assistantName })}
              </p>
              {assistant.source === 'faq' && (
                <p className="text-[10px] text-amber-700">{t('assistantDemoNote')}</p>
              )}
            </div>
            {assistant.thinking ? (
              <Loader2 size={16} className="animate-spin text-brand" aria-label={t('assistantThinking')} />
            ) : (
              <button
                type="button"
                onClick={() => speakSmart(assistant.reply, replyLangRef.current, settings)}
                aria-label={t('replayWarning')}
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white text-brand transition hover:bg-canvas"
              >
                <Volume2 size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft/70">
            {t('assistantYou')}
          </p>
          <p className="text-[14px] italic leading-snug text-ink-soft">“{assistant.question}”</p>

          <p className="mt-3 text-[21px] font-semibold leading-snug text-ink sm:text-[23px]">
            {assistant.thinking ? t('assistantThinking') : assistant.reply}
          </p>
        </section>
      )}

      <AnalysisPanel
        t={t}
        lang={lang}
        analysis={analysis}
        onContinue={requestPin}
        dailyLimit={settings.dailyLimit}
      />

      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-brand/25 bg-white/55 px-3.5 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-400 text-[13px] font-bold text-amber-950">
          {(primary?.name || 'P').slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            {t('trustTitle')}
          </p>
          <p className="truncate text-[12.5px] font-semibold text-ink">
            {primary ? `${primary.name}${primary.relation ? ` — ${primary.relation}` : ''}` : t('noPrimary')}
          </p>
        </div>
        {primary && (
          <a
            href={`tel:${primary.phone}`}
            className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-[11.5px] font-bold text-brand"
          >
            {t('callPrimary', { name: primary.name })}
          </a>
        )}
      </div>

      {phase === 'shield' && (
        <CoolDownShield
          analysis={analysis}
          lang={lang}
          t={t}
          reason={pauseReason}
          contactName={contactName}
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
