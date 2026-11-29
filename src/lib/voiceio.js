// Voice output helpers: Sarvam Bulbul when a key is set, browser speech as fallback.
import { assistantApi } from './api'
import { speak, stopSpeaking, synthesisSupported } from './speech'

let activeAudio = null
let activeUrl = null
let voiceStatus

/** Only call the Sarvam proxy when a key is actually configured. */
async function sarvamReady() {
  if (voiceStatus !== undefined) return voiceStatus
  try {
    const data = await assistantApi.status()
    voiceStatus = data?.voice?.provider === 'sarvam'
  } catch {
    voiceStatus = false
  }
  return voiceStatus
}

export function voicePrefs(settings) {
  return {
    rate: settings?.voiceSpeed === 'slow' ? 0.72 : 0.9,
    voiceType: settings?.voiceType || 'auto',
  }
}

/** Speak text and resolve to the engine used ('sarvam' | 'browser' | 'none'). */
export async function speakSmart(text, lang, settings) {
  if (!text) return 'none'
  const prefs = voicePrefs(settings)

  try {
    if (!(await sarvamReady())) return speak(text, lang, prefs) ? 'browser' : 'none'
    const data = await assistantApi.tts(text, lang)
    if (data?.audio) {
      stopAllSpeech()
      const url = base64ToUrl(data.audio, data.mimetype || 'audio/wav')
      activeUrl = url
      activeAudio = new Audio(url)
      activeAudio.playbackRate = 1
      await activeAudio.play()
      return 'sarvam'
    }
  } catch {
    /* no key or request failed — use the browser voice */
  }

  return speak(text, lang, prefs) ? 'browser' : 'none'
}

export function stopAllSpeech() {
  stopSpeaking()
  if (activeAudio) {
    try {
      activeAudio.pause()
    } catch {
      /* no-op */
    }
    activeAudio = null
  }
  if (activeUrl) {
    URL.revokeObjectURL(activeUrl)
    activeUrl = null
  }
}

export const canSpeak = synthesisSupported

function base64ToUrl(base64, mimetype) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return URL.createObjectURL(new Blob([bytes], { type: mimetype }))
}

/** Record microphone audio until stop() is called (Sarvam STT path). */
export async function startRecording() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    throw new Error('recording_unsupported')
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
    ? 'audio/webm;codecs=opus'
    : MediaRecorder.isTypeSupported('audio/mp4')
      ? 'audio/mp4'
      : ''
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
  const chunks = []

  recorder.ondataavailable = (event) => {
    if (event.data?.size) chunks.push(event.data)
  }

  recorder.start()

  return {
    stop: () =>
      new Promise((resolve) => {
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop())
          resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }))
        }
        try {
          recorder.stop()
        } catch {
          stream.getTracks().forEach((track) => track.stop())
          resolve(new Blob(chunks, { type: 'audio/webm' }))
        }
      }),
    cancel: () => {
      try {
        recorder.stop()
      } catch {
        /* no-op */
      }
      stream.getTracks().forEach((track) => track.stop())
    },
  }
}
