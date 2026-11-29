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

const FEMALE_HINT = /female|woman|zira|heera|swara|kalpana|aditi|raveena|samantha|priya|ananya/i
const MALE_HINT = /male|man|ravi|madhur|prabhat|rahul|gopal|rishi|daniel|alex/i

function pickVoice(lang, voiceType = 'auto') {
  const target = SPEECH_CODES[lang] || 'en-IN'
  const voices = window.speechSynthesis.getVoices()
  if (!voices?.length) return null

  const normalized = (value) => (value || '').replace('_', '-').toLowerCase()
  const inLang = voices.filter(
    (voice) =>
      normalized(voice.lang) === target.toLowerCase() ||
      normalized(voice.lang).startsWith(target.slice(0, 2)),
  )

  if (inLang.length && voiceType !== 'auto') {
    const hint = voiceType === 'female' ? FEMALE_HINT : MALE_HINT
    const match = inLang.find((voice) => hint.test(voice.name) || hint.test(voice.voiceURI))
    if (match) return match
  }

  if (inLang[0]) return inLang[0]
  return voices.find((voice) => normalized(voice.lang).startsWith('en-in')) || null
}

/** Speak text aloud in the selected language. Returns false if unsupported. */
export function speak(text, lang, { rate = 0.88, voiceType = 'auto' } = {}) {
  if (!synthesisSupported()) return false
  const synth = window.speechSynthesis
  try {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = SPEECH_CODES[lang] || 'en-IN'
    utterance.rate = rate
    utterance.pitch = 1
    utterance.volume = 1
    const voice = pickVoice(lang, voiceType)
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
