import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import fs from 'node:fs'
import { migrate } from './db/index.js'

const app = express()
const PORT = Number(process.env.APP_PORT || process.env.PORT || 3000)

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())

// Audio uploads for Sarvam speech-to-text arrive as a raw body.
app.use('/api/voice/stt', express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '12mb' }))

app.get('/api/health', (req, res) => res.json({ ok: true, demo: !process.env.WHATSAPP_ACCESS_TOKEN }))

const { default: authRoutes } = await import('./routes/auth.js')
const { default: appRoutes } = await import('./routes/app.js')
app.use('/api/auth', authRoutes)
app.use('/api', appRoutes)

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }))

// Serve the built SPA when it exists (Docker / production build).
const dist = path.join(process.cwd(), 'dist')
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist, { maxAge: '1h', setHeaders: (res, file) => {
    if (file.endsWith('index.html') || file.endsWith('sw.js')) res.setHeader('Cache-Control', 'no-cache')
  } }))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    if (req.path.includes('.')) return next()
    return res.sendFile(path.join(dist, 'index.html'))
  })
}

app.use((error, req, res, next) => {
  console.error('[server] unhandled error:', error)
  if (res.headersSent) return next(error)
  res.status(500).json({ error: 'server_error' })
})

await migrate()

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  KavachPause API + app listening on http://localhost:${PORT}`)
  const demo = {
    whatsapp: !process.env.WHATSAPP_ACCESS_TOKEN && !process.env.TWILIO_ACCOUNT_SID ? 'demo' : 'live',
    voice: process.env.SARVAM_API_KEY ? 'sarvam' : 'browser-fallback',
    llm: process.env.LLM_API_KEY || process.env.SARVAM_API_KEY ? 'live' : 'faq-fallback',
  }
  console.log(`  modes: WhatsApp OTP=${demo.whatsapp}, voice=${demo.voice}, assistant=${demo.llm}\n`)
})
