import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

const COOKIE = 'kp_session'
const DAY = 24 * 60 * 60

export function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  // Demo-friendly fallback: a random per-boot secret. Sessions end on restart,
  // which is fine for a no-.env prototype and far safer than a hard-coded secret.
  if (!globalThis.__kpJwtSecret) globalThis.__kpJwtSecret = crypto.randomBytes(48).toString('hex')
  return globalThis.__kpJwtSecret
}

export function signSession(user) {
  return jwt.sign({ uid: user.id, phone: user.phone }, jwtSecret(), { expiresIn: '30d' })
}

export function setSessionCookie(req, res, token) {
  // Cookies are `Secure` whenever the request actually arrives over HTTPS
  // (or APP_URL is https). Plain-HTTP LAN testing still works in demo mode.
  const forwarded = String(req?.headers?.['x-forwarded-proto'] || '')
  const https = Boolean(req?.secure) || forwarded.includes('https') || (process.env.APP_URL || '').startsWith('https')
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: https && process.env.COOKIE_INSECURE !== '1',
    sameSite: 'lax',
    maxAge: 30 * DAY * 1000,
    path: '/',
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { path: '/' })
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE]
  if (!token) return null
  try {
    return jwt.verify(token, jwtSecret())
  } catch {
    return null
  }
}

export function requireAuth(req, res, next) {
  const session = readSession(req)
  if (!session?.uid) return res.status(401).json({ error: 'unauthorized' })
  req.session = session
  return next()
}

export function hashOtp(phone, code) {
  return crypto.createHmac('sha256', jwtSecret()).update(`${phone}:${code}`).digest('hex')
}

export function safeEqual(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

export function normalizePhone(input) {
  const digits = String(input || '').replace(/\D/g, '')
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  if (!/^[6-9]\d{9}$/.test(local)) return null
  return `+91${local}`
}

export function maskPhone(phone) {
  return phone ? `+91 ••••• ${phone.slice(-4)}` : ''
}
