// Demo auth for deployments without a reachable API (for example the static
// Vercel build). The OTP is generated in this browser, shown in the UI banner,
// and stored only in localStorage — no secrets, no database, no server.
//
// The same rules as the Express route apply so the flow feels identical:
// 5-minute expiry, 5 attempts, 3 requests per number per 10 minutes, 30s resend.

const SESSION_KEY = 'kp-demo-session'
const CODE_KEY = 'kp-demo-code'
const REQUESTS_KEY = 'kp-demo-requests'

const OTP_TTL_MS = 5 * 60 * 1000
const MAX_ATTEMPTS = 5
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 3
const RESEND_SECONDS = 30

export class DemoError extends Error {
  constructor(code, data = {}) {
    super(code)
    this.name = 'DemoError'
    this.code = code
    this.data = { error: code, ...data }
  }
}

const storage = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function read(key, fallback) {
  try {
    const raw = storage()?.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    storage()?.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode — the flow still works for this page view */
  }
}

function remove(key) {
  try {
    storage()?.removeItem(key)
  } catch {
    /* ignore */
  }
}

export function normalizePhone(input) {
  const digits = String(input || '').replace(/\D/g, '')
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  if (!/^[6-9]\d{9}$/.test(local)) return null
  return `+91${local}`
}

function randomCode() {
  const bytes = new Uint32Array(1)
  try {
    crypto.getRandomValues(bytes)
    return String(bytes[0] % 1000000).padStart(6, '0')
  } catch {
    return String(Math.floor(Math.random() * 1000000)).padStart(6, '0')
  }
}

function saveSession(user) {
  write(SESSION_KEY, { user })
}

export function requestDemoOtp(input) {
  const phone = normalizePhone(input)
  if (!phone) throw new DemoError('invalid_phone')

  const now = Date.now()
  const requests = read(REQUESTS_KEY, {})
  const recent = (Array.isArray(requests[phone]) ? requests[phone] : []).filter(
    (sentAt) => now - sentAt < RATE_WINDOW_MS,
  )
  if (recent.length >= RATE_MAX) {
    const oldest = recent[0]
    const retryAfterMinutes = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 60000))
    throw new DemoError('rate_limited', { retryAfterMinutes })
  }

  requests[phone] = [...recent, now]
  write(REQUESTS_KEY, requests)

  const code = randomCode()
  write(CODE_KEY, { phone, code, attempts: 0, expiresAt: now + OTP_TTL_MS })

  return {
    ok: true,
    phone,
    demo: true,
    demoCode: code,
    reason: 'api_unavailable',
    resendAfter: RESEND_SECONDS,
    local: true,
  }
}

export function verifyDemoOtp(input, rawCode) {
  const phone = normalizePhone(input)
  const code = String(rawCode || '').replace(/\D/g, '')
  if (!phone) throw new DemoError('invalid_phone')
  if (!/^\d{6}$/.test(code)) throw new DemoError('invalid_code')

  const record = read(CODE_KEY, null)
  if (!record || record.phone !== phone) throw new DemoError('no_active_code')
  if (record.attempts >= MAX_ATTEMPTS) throw new DemoError('too_many_attempts')
  if (record.expiresAt < Date.now()) {
    remove(CODE_KEY)
    throw new DemoError('expired')
  }

  if (record.code !== code) {
    const attempts = record.attempts + 1
    write(CODE_KEY, { ...record, attempts })
    throw new DemoError('wrong_code', { attemptsLeft: Math.max(0, MAX_ATTEMPTS - attempts) })
  }

  remove(CODE_KEY)

  const previous = read(SESSION_KEY, null)?.user
  const returning = previous?.phone === phone
  const user = {
    id: returning ? previous.id : `demo-${phone.slice(-10)}`,
    phone,
    name: returning ? previous.name || '' : '',
    language: returning ? previous.language || 'en' : 'en',
    avatar: returning ? previous.avatar || '' : '',
    createdAt: returning ? previous.createdAt : new Date().toISOString(),
    onboarded: Boolean(returning && previous.name),
  }
  saveSession(user)

  return { ok: true, isNew: !user.onboarded, user, settings: { language: user.language }, local: true }
}

export function demoSession() {
  const user = read(SESSION_KEY, null)?.user || null
  if (!user) return { user: null }
  return { user, settings: { language: user.language || 'en' }, local: true }
}

export function updateDemoUser(patch) {
  const current = read(SESSION_KEY, null)?.user
  if (!current) throw new DemoError('unauthorized')
  const user = { ...current, ...patch }
  user.onboarded = Boolean(user.name)
  saveSession(user)
  return { ok: true, user, settings: { language: user.language || 'en' }, local: true }
}

export function clearDemoSession() {
  remove(SESSION_KEY)
  remove(CODE_KEY)
}
