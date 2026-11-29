import { Router } from 'express'
import { and, eq, gte } from 'drizzle-orm'
import { db, tables } from '../db/index.js'
import { requireAuth } from '../lib/auth.js'
import { activityFor, ensureSettings, getSettings, listContacts, publicUser } from '../lib/store.js'
import { findFaqAnswer, faqFallback } from '../lib/faq.js'
import { askLlm, llmIsLive } from '../providers/llm.js'
import { sarvamIsLive, transcribe, speak } from '../providers/sarvam.js'
import { isDemoWhatsApp, whatsappProvider } from '../providers/whatsapp.js'

const router = Router()
router.use(requireAuth)

const LANGS = ['en', 'hi', 'kn']
const pickLang = (value, fallback = 'en') => (LANGS.includes(value) ? value : fallback)
const nameKey = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 80)

router.get('/bootstrap', async (req, res) => {
  const rows = await db.select().from(tables.users).where(eq(tables.users.id, req.session.uid)).limit(1)
  const user = rows[0]
  if (!user) return res.status(401).json({ error: 'unauthorized' })
  const activity = await activityFor(user.id)
  return res.json({ user: publicUser(user), ...activity })
})

/* ---------------- profile ---------------- */

router.patch('/profile', async (req, res) => {
  const patch = {}
  if (typeof req.body?.name === 'string') {
    const name = req.body.name.trim().slice(0, 60)
    if (name.length < 2) return res.status(400).json({ error: 'invalid_name' })
    patch.name = name
  }
  if (typeof req.body?.language === 'string') patch.language = pickLang(req.body.language)
  if (typeof req.body?.avatar === 'string') {
    const avatar = req.body.avatar
    if (avatar && !/^data:image\/(png|jpeg|webp);base64,/.test(avatar)) {
      return res.status(400).json({ error: 'invalid_avatar' })
    }
    if (avatar.length > 900000) return res.status(400).json({ error: 'avatar_too_large' })
    patch.avatar = avatar
  }
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'nothing_to_update' })

  await db.update(tables.users).set(patch).where(eq(tables.users.id, req.session.uid))
  if (patch.language) {
    await db
      .update(tables.settings)
      .set({ language: patch.language, updatedAt: new Date().toISOString() })
      .where(eq(tables.settings.userId, req.session.uid))
  }
  const rows = await db.select().from(tables.users).where(eq(tables.users.id, req.session.uid)).limit(1)
  return res.json({ ok: true, user: publicUser(rows[0]), settings: await getSettings(req.session.uid) })
})

router.delete('/profile', async (req, res) => {
  const uid = req.session.uid
  for (const table of [tables.checks, tables.payments, tables.contacts, tables.payees]) {
    await db.delete(table).where(eq(table.userId, uid))
  }
  await db.delete(tables.settings).where(eq(tables.settings.userId, uid))
  await db.delete(tables.users).where(eq(tables.users.id, uid))
  res.json({ ok: true })
})

/* ---------------- settings ---------------- */

router.get('/settings', async (req, res) => {
  res.json({ settings: await ensureSettings(req.session.uid) })
})

router.patch('/settings', async (req, res) => {
  const current = await ensureSettings(req.session.uid)
  const body = req.body || {}
  const patch = { updatedAt: new Date().toISOString() }

  if (typeof body.assistantName === 'string') {
    const name = body.assistantName.trim().slice(0, 20)
    if (name.length < 2) return res.status(400).json({ error: 'invalid_assistant_name' })
    patch.assistantName = name
  }
  if (body.language !== undefined) patch.language = pickLang(body.language, current.language)
  if (['slow', 'normal'].includes(body.voiceSpeed)) patch.voiceSpeed = body.voiceSpeed
  if (['auto', 'female', 'male'].includes(body.voiceType)) patch.voiceType = body.voiceType
  if (['normal', 'large', 'xlarge'].includes(body.textSize)) patch.textSize = body.textSize
  if (body.highContrast !== undefined) patch.highContrast = body.highContrast ? 1 : 0
  if (['low', 'normal', 'high'].includes(body.sensitivity)) patch.sensitivity = body.sensitivity
  if (body.dailyLimit !== undefined) {
    const limit = Number(body.dailyLimit)
    if (!Number.isFinite(limit) || limit < 100 || limit > 500000) return res.status(400).json({ error: 'invalid_limit' })
    patch.dailyLimit = Math.round(limit)
  }
  if (body.weeklySummary !== undefined) patch.weeklySummary = body.weeklySummary ? 1 : 0
  if (body.wakeWord !== undefined) patch.wakeWord = body.wakeWord ? 1 : 0

  await db.update(tables.settings).set(patch).where(eq(tables.settings.userId, req.session.uid))
  if (patch.language) {
    await db.update(tables.users).set({ language: patch.language }).where(eq(tables.users.id, req.session.uid))
  }
  res.json({ ok: true, settings: await getSettings(req.session.uid) })
})

/* ---------------- contacts ---------------- */

router.get('/contacts', async (req, res) => {
  res.json({ contacts: await listContacts(req.session.uid) })
})

router.post('/contacts', async (req, res) => {
  const existing = await listContacts(req.session.uid)
  if (existing.length >= 5) return res.status(400).json({ error: 'contact_limit' })

  const name = String(req.body?.name || '').trim().slice(0, 40)
  const phone = String(req.body?.phone || '').replace(/[^\d+]/g, '')
  const relation = String(req.body?.relation || '').trim().slice(0, 30)
  if (name.length < 2) return res.status(400).json({ error: 'invalid_name' })
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: 'invalid_phone' })

  const makePrimary = Boolean(req.body?.isPrimary) || existing.length === 0
  if (makePrimary) {
    await db.update(tables.contacts).set({ isPrimary: 0 }).where(eq(tables.contacts.userId, req.session.uid))
  }
  const inserted = await db
    .insert(tables.contacts)
    .values({
      userId: req.session.uid,
      name,
      relation,
      phone,
      isPrimary: makePrimary ? 1 : 0,
      createdAt: new Date().toISOString(),
    })
    .returning()

  res.json({ ok: true, contact: inserted[0], contacts: await listContacts(req.session.uid) })
})

router.patch('/contacts/:id', async (req, res) => {
  const id = Number(req.params.id)
  const rows = await db
    .select()
    .from(tables.contacts)
    .where(and(eq(tables.contacts.id, id), eq(tables.contacts.userId, req.session.uid)))
    .limit(1)
  if (!rows[0]) return res.status(404).json({ error: 'not_found' })

  const patch = {}
  if (typeof req.body?.name === 'string') patch.name = req.body.name.trim().slice(0, 40)
  if (typeof req.body?.relation === 'string') patch.relation = req.body.relation.trim().slice(0, 30)
  if (typeof req.body?.phone === 'string') {
    const phone = req.body.phone.replace(/[^\d+]/g, '')
    if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: 'invalid_phone' })
    patch.phone = phone
  }
  if (patch.name !== undefined && patch.name.length < 2) return res.status(400).json({ error: 'invalid_name' })

  if (req.body?.isPrimary) {
    await db.update(tables.contacts).set({ isPrimary: 0 }).where(eq(tables.contacts.userId, req.session.uid))
    patch.isPrimary = 1
  }
  if (Object.keys(patch).length) {
    await db.update(tables.contacts).set(patch).where(eq(tables.contacts.id, id))
  }
  res.json({ ok: true, contacts: await listContacts(req.session.uid) })
})

router.delete('/contacts/:id', async (req, res) => {
  const id = Number(req.params.id)
  const rows = await db
    .select()
    .from(tables.contacts)
    .where(and(eq(tables.contacts.id, id), eq(tables.contacts.userId, req.session.uid)))
    .limit(1)
  if (!rows[0]) return res.status(404).json({ error: 'not_found' })
  await db.delete(tables.contacts).where(eq(tables.contacts.id, id))
  const left = await listContacts(req.session.uid)
  if (rows[0].isPrimary && left.length) {
    await db.update(tables.contacts).set({ isPrimary: 1 }).where(eq(tables.contacts.id, left[0].id))
  }
  res.json({ ok: true, contacts: await listContacts(req.session.uid) })
})

/* ---------------- activity + payments ---------------- */

router.post('/checks', async (req, res) => {
  const transcript = String(req.body?.transcript || '').slice(0, 800)
  if (!transcript.trim()) return res.status(400).json({ error: 'empty_transcript' })
  const level = ['safe', 'caution', 'high'].includes(req.body?.level) ? req.body.level : 'safe'
  const score = Math.max(0, Math.min(100, Number(req.body?.score) || 0))
  const amount = Number.isFinite(Number(req.body?.amount)) ? Math.round(Number(req.body.amount)) : null

  await db.insert(tables.checks).values({
    userId: req.session.uid,
    transcript,
    level,
    score,
    category: req.body?.category || null,
    amount,
    payee: req.body?.payee ? String(req.body.payee).slice(0, 120) : null,
    createdAt: new Date().toISOString(),
  })
  res.json({ ok: true })
})

/** Called before the PIN screen: applies daily limit + new-payee cool-off. */
router.post('/payments/decide', async (req, res) => {
  const settingsRow = await ensureSettings(req.session.uid)
  const amount = Math.round(Number(req.body?.amount) || 0)
  const payee = String(req.body?.payee || '').slice(0, 120)
  const key = nameKey(payee)
  if (amount <= 0) return res.status(400).json({ error: 'invalid_amount' })

  const knownRows = key
    ? await db
        .select()
        .from(tables.payees)
        .where(and(eq(tables.payees.userId, req.session.uid), eq(tables.payees.nameKey, key)))
        .limit(1)
    : []
  const isNewPayee = !knownRows[0]

  const overLimit = amount > settingsRow.dailyLimit
  const newPayeePause = isNewPayee && amount > 2000
  const reason = overLimit ? 'dailyLimit' : newPayeePause ? 'newPayee' : null

  res.json({
    requiresPause: Boolean(reason),
    reason,
    isNewPayee,
    dailyLimit: settingsRow.dailyLimit,
  })
})

router.post('/payments', async (req, res) => {
  const amount = Math.round(Number(req.body?.amount) || 0)
  const payee = String(req.body?.payee || '').slice(0, 120)
  const status = ['paid', 'cancelled', 'blocked'].includes(req.body?.status) ? req.body.status : 'paid'

  if (amount > 0) {
    await db.insert(tables.payments).values({
      userId: req.session.uid,
      amount,
      payee,
      status,
      createdAt: new Date().toISOString(),
    })
    const key = nameKey(payee)
    if (key) {
      const existing = await db
        .select()
        .from(tables.payees)
        .where(and(eq(tables.payees.userId, req.session.uid), eq(tables.payees.nameKey, key)))
        .limit(1)
      if (!existing[0]) {
        await db.insert(tables.payees).values({ userId: req.session.uid, nameKey: key, createdAt: new Date().toISOString() })
      }
    }
  }
  res.json({ ok: true })
})

router.get('/activity', async (req, res) => {
  const activity = await activityFor(req.session.uid)
  res.json({ ...activity })
})

/* ---------------- weekly family summary ---------------- */

router.get('/summary/weekly', async (req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const [paused, contacts, settingsRow] = await Promise.all([
    db
      .select()
      .from(tables.payments)
      .where(and(eq(tables.payments.userId, req.session.uid), eq(tables.payments.status, 'cancelled'), gte(tables.payments.createdAt, since))),
    listContacts(req.session.uid),
    ensureSettings(req.session.uid),
  ])
  const primary = contacts.find((contact) => contact.isPrimary) || contacts[0] || null
  const total = paused.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
  const preview = {
    en: `KavachPause weekly summary: ${paused.length} risky payment(s) paused, ₹${total.toLocaleString('en-IN')} protected. Please check in with them.`,
    hi: `कवचPause साप्ताहिक सारांश: ${paused.length} जोखिम भरे भुगतान रोके गए, ₹${total.toLocaleString('en-IN')} बचाए गए। कृपया उनसे बात करें।`,
    kn: `ಕವಚPause ಸಾಪ್ತಾಹಿಕ ಸಾರಾಂಶ: ${paused.length} ಅಪಾಯಕಾರಿ ಪಾವತಿಗಳನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ, ₹${total.toLocaleString('en-IN')} ರಕ್ಷಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅವರೊಂದಿಗೆ ಮಾತನಾಡಿ.`,
  }

  res.json({
    primaryContact: primary,
    pausedCount: paused.length,
    protectedAmount: total,
    preview,
    delivery: isDemoWhatsApp ? 'demo' : 'configured',
    weeklySummaryEnabled: Boolean(settingsRow.weeklySummary),
  })
})

/* ---------------- assistant ---------------- */

router.post('/assistant/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim().slice(0, 500)
  const lang = pickLang(req.body?.lang)
  if (!message) return res.status(400).json({ error: 'empty_message' })

  const llm = await askLlm(message, lang)
  if (llm) return res.json({ reply: llm.text, source: 'llm', live: true })

  const faq = findFaqAnswer(message, lang)
  if (faq) return res.json({ reply: faq.text, source: 'faq', live: false, demo: true })
  return res.json({ reply: faqFallback(lang), source: 'faq', live: false, demo: true })
})

/* ---------------- voice (Sarvam proxy) ---------------- */

router.post('/voice/stt', async (req, res) => {
  if (!sarvamIsLive()) return res.status(503).json({ error: 'no_voice_key', demo: true })
  if (!req.body?.length) return res.status(400).json({ error: 'no_audio' })
  try {
    const result = await transcribe(req.body, req.headers['content-type'], req.headers['x-language'])
    if (!result?.transcript) return res.status(422).json({ error: 'no_speech' })
    return res.json(result)
  } catch (error) {
    console.error('[voice] stt failed:', error.message)
    return res.status(502).json({ error: 'stt_failed' })
  }
})

router.post('/voice/tts', async (req, res) => {
  if (!sarvamIsLive()) return res.status(503).json({ error: 'no_voice_key', demo: true })
  const text = String(req.body?.text || '').trim().slice(0, 900)
  const lang = pickLang(req.body?.lang)
  if (!text) return res.status(400).json({ error: 'empty_text' })
  try {
    const result = await speak(text, lang)
    if (!result) return res.status(502).json({ error: 'tts_failed' })
    return res.json(result)
  } catch (error) {
    console.error('[voice] tts failed:', error.message)
    return res.status(502).json({ error: 'tts_failed' })
  }
})

router.get('/status', async (req, res) => {
  res.json({
    whatsapp: { provider: whatsappProvider, demo: isDemoWhatsApp },
    voice: { provider: sarvamIsLive() ? 'sarvam' : 'browser', demo: !sarvamIsLive() },
    llm: { provider: llmIsLive() ? 'configured' : 'faq', demo: !llmIsLive() },
  })
})

export default router
