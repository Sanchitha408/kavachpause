// Pluggable chat provider: Sarvam-105B, Gemini or OpenAI.
// Falls back to the offline FAQ brain when no key is configured.

const SYSTEM_PROMPT = `You are KavachPause's calm, respectful safety assistant for elderly Indian users.
Reply in the SAME language and script the user used (English, Hindi or Kannada).
Use at most 2-3 short sentences, simple everyday words, no jargon, no markdown.
Never ask for, confirm or repeat a UPI PIN, OTP, CVV or password.
Never invent amounts, names or phone numbers. Only mention a payment amount or payee if the user gave it.
If the request sounds like a scam, advise them to stop, end the call and contact a family member or 1930.`

export function llmConfig() {
  const provider = (process.env.LLM_PROVIDER || 'auto').toLowerCase()
  const key = process.env.LLM_API_KEY || process.env.SARVAM_API_KEY || ''
  const resolved =
    provider !== 'auto'
      ? provider
      : process.env.LLM_API_KEY
        ? 'openai'
        : process.env.SARVAM_API_KEY
          ? 'sarvam'
          : process.env.GEMINI_API_KEY
            ? 'gemini'
            : 'none'
  const model =
    process.env.LLM_MODEL ||
    (resolved === 'sarvam' ? 'sarvam-105b' : resolved === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini')
  return { provider: resolved, key, model }
}

export const llmIsLive = () => {
  const { provider, key } = llmConfig()
  return provider !== 'none' && Boolean(key)
}

/** Returns { text, source } or null when no provider/key is available. */
export async function askLlm(message, lang, history = []) {
  const { provider, key, model } = llmConfig()
  if (!key || provider === 'none') return null

  const language = lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'kn' ? 'Kannada script' : 'English'
  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\nAnswer in ${language}.` },
    ...history.slice(-4),
    { role: 'user', content: message },
  ]

  try {
    if (provider === 'sarvam') {
      return await openAiCompatible('https://api.sarvam.ai/v1/chat/completions', key, model, messages, 200)
    }
    if (provider === 'gemini') {
      return await gemini(key, model, messages)
    }
    if (provider === 'openai') {
      const base = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
      return await openAiCompatible(`${base}/chat/completions`, key, model, messages, 200)
    }
    return null
  } catch (error) {
    console.error('[llm] request failed:', error.message)
    return null
  }
}

async function openAiCompatible(url, key, model, messages, maxTokens) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: maxTokens }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`${response.status} ${(await response.text()).slice(0, 160)}`)
  const data = await response.json()
  return finish(data?.choices?.[0]?.message?.content)
}

async function gemini(key, model, messages) {
  const system = messages.find((message) => message.role === 'system')?.content || ''
  const contents = messages
    .filter((message) => message.role !== 'system')
    .map((message) => ({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content }] }))
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 220 },
      }),
      signal: AbortSignal.timeout(15000),
    },
  )
  if (!response.ok) throw new Error(`${response.status} ${(await response.text()).slice(0, 160)}`)
  const data = await response.json()
  return finish(data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join(' '))
}

function finish(text) {
  const clean = String(text || '').trim()
  if (!clean) return null
  return { text: clean.slice(0, 600), source: 'llm' }
}
