// Sarvam AI voice: Saaras speech-to-text and Bulbul text-to-speech.
// Both are optional — the client falls back to Web Speech when no key is set.
const BASE = 'https://api.sarvam.ai'

export const sarvamIsLive = () => Boolean(process.env.SARVAM_API_KEY)

export async function transcribe(buffer, mimetype, languageHint) {
  if (!process.env.SARVAM_API_KEY) return null
  const form = new FormData()
  const blob = new Blob([buffer], { type: mimetype || 'audio/webm' })
  form.append('file', blob, `voice.${extensionFor(mimetype)}`)
  form.append('model', process.env.SARVAM_STT_MODEL || 'saaras:v4')
  form.append('mode', 'transcribe')
  if (languageHint) form.append('language_code', toSarvamCode(languageHint))

  const response = await fetch(`${BASE}/speech-to-text`, {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY },
    body: form,
    signal: AbortSignal.timeout(25000),
  })
  if (!response.ok) throw new Error(`Sarvam STT ${response.status}: ${(await response.text()).slice(0, 160)}`)
  const data = await response.json()
  return {
    transcript: String(data.transcript || '').trim(),
    languageCode: String(data.language_code || '').trim(),
    language: fromSarvamCode(data.language_code),
  }
}

export async function speak(text, lang) {
  if (!process.env.SARVAM_API_KEY) return null
  const response = await fetch(`${BASE}/text-to-speech`, {
    method: 'POST',
    headers: {
      'api-subscription-key': process.env.SARVAM_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: String(text).slice(0, 900),
      target_language_code: toSarvamCode(lang),
      speaker: process.env.SARVAM_TTS_SPEAKER || 'shubh',
      model: process.env.SARVAM_TTS_MODEL || 'bulbul:v3',
      pace: process.env.SARVAM_TTS_PACE ? Number(process.env.SARVAM_TTS_PACE) : 0.95,
    }),
    signal: AbortSignal.timeout(25000),
  })
  if (!response.ok) throw new Error(`Sarvam TTS ${response.status}: ${(await response.text()).slice(0, 160)}`)
  const data = await response.json()
  const audio = data?.audios?.[0]
  if (!audio) return null
  return { audio, mimetype: 'audio/wav' }
}

export function toSarvamCode(lang) {
  const map = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', 'en-IN': 'en-IN', 'hi-IN': 'hi-IN', 'kn-IN': 'kn-IN' }
  return map[lang] || (String(lang).includes('-') ? lang : 'en-IN')
}

export function fromSarvamCode(code) {
  const value = String(code || '').toLowerCase()
  if (value.startsWith('hi')) return 'hi'
  if (value.startsWith('kn')) return 'kn'
  if (value.startsWith('en')) return 'en'
  return ''
}

function extensionFor(mimetype = '') {
  if (mimetype.includes('wav')) return 'wav'
  if (mimetype.includes('mp4')) return 'm4a'
  if (mimetype.includes('ogg')) return 'ogg'
  if (mimetype.includes('mpeg')) return 'mp3'
  return 'webm'
}
