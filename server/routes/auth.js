import { Router } from 'express'
import crypto from 'node:crypto'
import { and, asc, eq, gte, lt } from 'drizzle-orm'
import { db, tables } from '../db/index.js'
import {
  clearSessionCookie,
  hashOtp,
  normalizePhone,
  readSession,
  requireAuth,
  safeEqual,
  setSessionCookie,
  signSession,
} from '../lib/auth.js'
import { activityFor, ensureSettings, publicUser } from '../lib/store.js'
import { whatsapp } from '../providers/whatsapp.js'

const router = Router()

const OTP_TTL_MS = 5 * 60 * 1000
const OTP_MAX_ATTEMPTS = 5
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 3
const RESEND_SECONDS = 30

router.post('/request-otp', async (req, res) => {
  const phone = normalizePhone(req.body?.phone)
  if (!phone) return res.status(400).json({ error: 'invalid_phone' })

  const now = Date.now()
  const cutoff = new Date(now - RATE_WINDOW_MS).toISOString()
  const recent = await db
    .select()
    .from(tables.otpRequests)
    .where(and(eq(tables.otpRequests.phone, phone), gte(tables.otpRequests.createdAt, cutoff)))

  if (recent.length >= RATE_MAX) {
    const oldest = recent.map((row) => new Date(row.createdAt).getTime()).sort()[0]
    const retryAfter = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 60000))
    return res.status(429).json({ error: 'rate_limited', retryAfterMinutes: retryAfter })
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0')
  const createdAt = new Date(now).toISOString()
  const expiresAt = new Date(now + OTP_TTL_MS).toISOString()

  await db.insert(tables.otpRequests).values({ phone, createdAt })
  // Older codes for this number stop working as soon as a new one is issued.
  await db
    .update(tables.otpCodes)
    .set({ consumed: 1 })
    .where(and(eq(tables.otpCodes.phone, phone), eq(tables.otpCodes.consumed, 0)))
  await db.insert(tables.otpCodes).values({
    phone,
    codeHash: hashOtp(phone, code),
    expiresAt,
    createdAt,
  })

  const delivery = await whatsapp.sendOtp(phone, code)
  // Never dead-end the login on a delivery problem: log the code on the server
  // and keep the flow going in demo mode, with an accurate reason for the UI.
  let reason = 'no_keys'
  if (delivery.error) {
    console.warn(`[otp] WhatsApp delivery failed for ${phone}: ${delivery.error}`)
    console.warn('[otp] Falling back to demo mode for this code.')
    reason = 'delivery_failed'
  }
  const demo = Boolean(delivery.demo) || Boolean(delivery.error)
  if (demo) console.log(`[demo otp] ${phone} -> ${code}  (${reason})`)

  return res.json({
    ok: true,
    phone,
    demo,
    demoCode: demo ? code : undefined,
    reason: demo ? reason : undefined,
    resendAfter: RESEND_SECONDS,
  })
})

router.post('/verify-otp', async (req, res) => {
  const phone = normalizePhone(req.body?.phone)
  const code = String(req.body?.code || '').replace(/\D/g, '')
  if (!phone) return res.status(400).json({ error: 'invalid_phone' })
  if (!/^\d{6}$/.test(code)) return res.status(400).json({ error: 'invalid_code' })

  // The locally hashed code is authoritative for demo mode (no keys, or a send
  // that fell back to demo). Twilio Verify issues its own codes, so ask the
  // provider only when the local hash does not match.
  const rows = await db
    .select()
    .from(tables.otpCodes)
    .where(and(eq(tables.otpCodes.phone, phone), eq(tables.otpCodes.consumed, 0)))
    .orderBy(asc(tables.otpCodes.id))

  const record = rows[rows.length - 1]

  if (record) {
    if (record.attempts >= OTP_MAX_ATTEMPTS) return res.status(429).json({ error: 'too_many_attempts' })
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'expired' })
    }

    let passed = safeEqual(hashOtp(phone, code), record.codeHash)
    if (!passed) passed = (await whatsapp.verifyOtp(phone, code)) === true

    if (!passed) {
      await db
        .update(tables.otpCodes)
        .set({ attempts: record.attempts + 1 })
        .where(eq(tables.otpCodes.id, record.id))
      const left = OTP_MAX_ATTEMPTS - (record.attempts + 1)
      return res.status(400).json({ error: 'wrong_code', attemptsLeft: Math.max(0, left) })
    }

    await db.update(tables.otpCodes).set({ consumed: 1 }).where(eq(tables.otpCodes.id, record.id))
  } else {
    const providerCheck = await whatsapp.verifyOtp(phone, code)
    if (providerCheck === null) return res.status(400).json({ error: 'no_active_code' })
    if (!providerCheck) return res.status(400).json({ error: 'wrong_code' })
  }

  const existing = await db.select().from(tables.users).where(eq(tables.users.phone, phone)).limit(1)
  let user = existing[0]
  let isNew = false

  if (!user) {
    const inserted = await db
      .insert(tables.users)
      .values({ phone, createdAt: new Date().toISOString() })
      .returning()
    user = inserted[0]
    isNew = true
  }

  const settings = await ensureSettings(user.id)
  if (user.name) {
    await db
      .update(tables.users)
      .set({ language: settings.language })
      .where(eq(tables.users.id, user.id))
  }

  setSessionCookie(req, res, signSession(user))
  // Cleanup expired codes for this number.
  await db
    .delete(tables.otpCodes)
    .where(and(eq(tables.otpCodes.phone, phone), lt(tables.otpCodes.expiresAt, new Date().toISOString())))

  return res.json({
    ok: true,
    isNew: isNew || !user.name,
    user: publicUser(user),
    settings,
  })
})

router.get('/me', async (req, res) => {
  const session = readSession(req)
  if (!session?.uid) return res.json({ user: null })
  const rows = await db.select().from(tables.users).where(eq(tables.users.id, session.uid)).limit(1)
  const user = rows[0]
  if (!user) {
    clearSessionCookie(res)
    return res.json({ user: null })
  }
  const settings = await ensureSettings(user.id)
  return res.json({ user: publicUser(user), settings })
})

router.post('/onboarding', requireAuth, async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 60)
  const language = ['en', 'hi', 'kn'].includes(req.body?.language) ? req.body.language : 'en'
  if (name.length < 2) return res.status(400).json({ error: 'invalid_name' })

  await db.update(tables.users).set({ name, language }).where(eq(tables.users.id, req.session.uid))
  await ensureSettings(req.session.uid)
  await db
    .update(tables.settings)
    .set({ language, updatedAt: new Date().toISOString() })
    .where(eq(tables.settings.userId, req.session.uid))

  const rows = await db.select().from(tables.users).where(eq(tables.users.id, req.session.uid)).limit(1)
  return res.json({ ok: true, user: publicUser(rows[0]) })
})

router.post('/logout', (req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

router.get('/bootstrap', requireAuth, async (req, res) => {
  const user = (await db.select().from(tables.users).where(eq(tables.users.id, req.session.uid)).limit(1))[0]
  if (!user) return res.status(401).json({ error: 'unauthorized' })
  const activity = await activityFor(user.id)
  return res.json({ user: publicUser(user), ...activity })
})

export default router
