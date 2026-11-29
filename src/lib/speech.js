import { SPEECH_CODES } from './i18n'

export function getRecognition() {
  if (typeof window === 'undefined') return null
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Recognition) return null
  const recognition = new Recognition()
  recognition.continuous = false
  recognition.interimResults = true
  recognition.maxAlternatives = 1
  return recognition
}

export function recognitionSupported() {
  if (typeof window === 'undefined') return false
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function synthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickVoice(lang) {
  const target = SPEECH_CODES[lang] || 'en-IN'
  const voices = window.speechSynthesis.getVoices()
  if (!voices?.length) return null

  const normalized = (value) => (value || '').replace('_', '-').toLowerCase()
  const exact = voices.find((voice) => normalized(voice.lang) === target.toLowerCase())
  if (exact) return exact
  return (
    voices.find((voice) => normalized(voice.lang).startsWith(target.slice(0, 2))) ||
    voices.find((voice) => normalized(voice.lang).startsWith('en-in')) ||
    null
  )
}

/** Speak a warning aloud in the selected language. Returns false if unsupported. */
export function speak(text, lang, { rate = 0.88 } = {}) {
  if (!synthesisSupported()) return false
  const synth = window.speechSynthesis
  try {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = SPEECH_CODES[lang] || 'en-IN'
    utterance.rate = rate
    utterance.pitch = 1
    utterance.volume = 1
    const voice = pickVoice(lang)
    if (voice) utterance.voice = voice
    synth.speak(utterance)
    return true
  } catch {
    return false
  }
}

export function stopSpeaking() {
  if (synthesisSupported()) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* no-op */
    }
  }
}

export function vibrate(pattern = [60, 40, 60]) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern)
    } catch {
      /* no-op */
    }
  }
}

const COMMAND_CANCEL = /stop|band|bandh|cancel|no|रोक|रुक|रद्द|बंद|ನಿಲ್ಲಿಸ|ಬೇಡ|ನಿಲ್ಲು/i
const COMMAND_ALERT = /alert|family|priya|help|परिवार|प्रिया|मदद|कुटुंब|ಪ್ರಿಯಾ|ಸಹಾಯ/i

export function readCommand(text) {
  if (COMMAND_CANCEL.test(text)) return 'cancel'
  if (COMMAND_ALERT.test(text)) return 'alert'
  return null
}
