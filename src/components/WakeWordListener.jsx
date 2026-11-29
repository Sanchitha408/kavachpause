import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mic } from 'lucide-react'
import { getRecognition, recognitionSupported } from '../lib/speech'
import { speakSmart, stopAllSpeech } from '../lib/voiceio'
import { useApp } from '../context/AppContext'

/**
 * Wake word that works only while KavachPause is open on screen.
 * There is deliberately no always-on/background listening: browsers cannot do it.
 */
export default function WakeWordListener({ name }) {
  const { settings, lang, t } = useApp()
  const navigate = useNavigate()
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)
  const enabledRef = useRef(false)
  const busyRef = useRef(false)

  const enabled = Number(settings.wakeWord) === 1 && Boolean(name) && recognitionSupported()

  useEffect(() => {
    if (!enabled) return undefined
    enabledRef.current = true

    const start = () => {
      if (!enabledRef.current || busyRef.current) return
      const recognition = getRecognition()
      if (!recognition) return
      recognition.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
      recognition.continuous = true
      recognition.interimResults = true

      recognition.onstart = () => setListening(true)
      recognition.onresult = (event) => {
        let text = ''
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          text += ` ${event.results[index][0].transcript}`
        }
        if (containsWakeWord(text, name)) wake()
      }
      recognition.onerror = () => setListening(false)
      recognition.onend = () => {
        setListening(false)
        recognitionRef.current = null
        if (enabledRef.current && !busyRef.current) {
          setTimeout(start, 1200)
        }
      }

      recognitionRef.current = recognition
      try {
        recognition.start()
      } catch {
        /* start can throw if the previous session is still closing */
      }
    }

    const wake = async () => {
      busyRef.current = true
      try {
        recognitionRef.current?.abort?.()
      } catch {
        /* no-op */
      }
      stopAllSpeech()
      await speakSmart(t('wakeGreeting', { name }), lang, settings)
      window.dispatchEvent(new CustomEvent('kp:wake'))
      navigate('/dashboard')
      setTimeout(() => {
        busyRef.current = false
        start()
      }, 3500)
    }

    start()

    const onVisibility = () => {
      if (document.hidden) {
        try {
          recognitionRef.current?.abort?.()
        } catch {
          /* no-op */
        }
      } else {
        start()
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      enabledRef.current = false
      document.removeEventListener('visibilitychange', onVisibility)
      try {
        recognitionRef.current?.abort?.()
      } catch {
        /* no-op */
      }
      recognitionRef.current = null
      setListening(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, name, lang])

  if (!enabled) return null

  return (
    <div className="fixed bottom-20 right-3 z-20 sm:bottom-4">
      <span className="flex items-center gap-1.5 rounded-full border border-brand/20 bg-white/95 px-3 py-2 text-[11px] font-semibold text-brand shadow-lg">
        <Mic size={13} className={listening ? 'animate-pulse' : ''} aria-hidden="true" />
        {t('wakeListening', { name })}
      </span>
    </div>
  )
}

function containsWakeWord(text, name) {
  const haystack = ` ${String(text || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ')} `
  const needle = String(name || '').toLowerCase().trim()
  if (!needle) return false
  return haystack.includes(` ${needle} `) || haystack.includes(needle)
}
