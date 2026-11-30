# KavachPause — final status

Date: 29 November 2026
Branch: `main` (committed locally; the push and deploy steps are in §9)

## 1. Phase-by-phase summary

| Phase | Scope | Status |
| --- | --- | --- |
| Foundation | Express API, Drizzle + SQLite/Postgres, SQL migrations, Docker, env templates, brand logo integration, PWA icons | **Done** |
| 1 — Landing | GSAP + ScrollTrigger + Lenis, word reveal, robot/shield visual, staggered problem cards, pinned 4 steps, looping meter + countdown ring, languages, trust, footer | **Done** |
| 2 — Login | Phone validation, 6-digit OTP boxes with auto-focus/paste, 30s resend, WhatsApp adapter (Meta / Twilio / demo), hashed OTP, 5-min expiry, 5 attempts, 3 requests/10 min, JWT httpOnly cookie, logout, onboarding, protected routes | **Done** |
| 3 — Dashboard | Time-based greeting by language, existing mic + risk meter flow, paused calls, money protected, last 5 checks, emergency contacts, helpline access | **Done** |
| 4 — Voice assistant | Sarvam Saaras STT (browser fallback), scam-first intent routing, payment intent → existing flow, LLM adapter (Sarvam/Gemini/OpenAI) + 20-entry FAQ × 3 languages, Bulbul TTS + `speechSynthesis`, large on-screen replies | **Done** |
| 5 — Profile & settings | Name/photo/language profile, assistant rename, wake word (with honest note), contacts CRUD (max 5, one primary), voice speed/type, text size, high contrast, sensitivity, daily limit, weekly summary, delete data, logout | **Done** |
| 6.1 — Verify caller | Local official-number list, read-aloud, claim detection ("someone from SBI/police…") preselects + speaks, "verify before use" label | **Done** |
| 6.2 — 1930 | One-tap `tel:1930` + cybercrime.gov.in on the pause shield and dashboard | **Done** |
| 6.3 — New-payee cool-off | First payment to an unknown payee above ₹2,000 always pauses 15s | **Done** |
| 6.4 — Scam practice | 3 fake scam calls per language, voice or buttons, friendly score and badge | **Done** |
| 6.5 — Weekly summary | API aggregates 7 days, preview in all 3 languages, demo-only send | **Partial (preview only by design)** |
| 6.6 — PWA | Manifest, 192/512 + maskable icons, apple-touch icon, offline shell, install prompt | **Done** |
| 7 — Quality pass | Browser test at 390px + desktop (30/30 checks), zero console errors, lint 0 errors, build passes, demo flows re-verified, motion respect, docs, README screenshots captured | **Done with limitations below** |

### What still needs your input / cannot be verified here

- **`docker compose up`** — Docker is not installed in this authoring environment, so the image was not
  built here. The Dockerfile, compose file and migrations are written and the app was verified with
  `npm run build && npm start` (same Express server that the container runs). Please run
  `docker compose up --build` once before pushing.
- **Real WhatsApp / Sarvam / LLM keys** — not present, so those paths are code-complete but untested
  against live APIs. Everything falls back to demo mode.
- **60fps motion reference** — the 60fps MCP and the shot
  `grok-bot-splash-mascot-expression-animation` are not available in this environment, so its exact
  motion could not be inspected or reproduced. Connect the MCP at
  <https://60fps.design/mcp?utm_source=shot-prompt&utm_medium=agent&utm_content=grok-bot-splash-mascot-expression-animation>
  to extract that specific spec. In the meantime the landing hero uses an equivalent calm motion
  language (see "Motion spec" below).

## 2. Motion spec used on the landing hero (option 3)

- **Trigger:** page load for the hero; viewport entry for cards and steps.
- **States:** words start at `yPercent: 120, opacity: 0`, settle at `0/1`; shield starts `scale: .85,
  opacity: 0`; pause card fades up last.
- **Timing:** headline 0.9s, 80ms stagger, 150ms initial delay; supporting copy 0.8s with 120ms stagger.
- **Easing:** `power4.out` for the word reveal, `power3.out` for cards, `sine.inOut` for the floating
  shield; a slow 26s linear orbit.
- **Why it works:** fast-out easing makes the reveal feel responsive while the stagger keeps the eye
  moving left-to-right, and the slow float gives the mascot a calm breathing rhythm instead of a busy
  loop. Under `prefers-reduced-motion` all of it resolves instantly to the final state.

## 3. New and major changed files

**New (backend/infra)**
```
server/index.js
server/db/index.js
server/db/schema.sqlite.js
server/db/schema.pg.js
server/db/migrations/sqlite/001_init.sql
server/db/migrations/sqlite/002_wake_word.sql
server/db/migrations/pg/001_init.sql
server/db/migrations/pg/002_wake_word.sql
server/lib/auth.js
server/lib/store.js
server/lib/faq.js
server/providers/whatsapp.js
server/providers/sarvam.js
server/providers/llm.js
server/routes/auth.js
server/routes/app.js
Dockerfile
docker-compose.yml
.env.example
example.env
public/brand/*.png (logo, mark, favicon, PWA icons)
public/manifest.webmanifest
public/sw.js
```

**New (frontend)**
```
src/context/AppContext.jsx
src/pages/Landing.jsx
src/pages/Login.jsx
src/pages/Onboarding.jsx
src/pages/Dashboard.jsx
src/pages/Profile.jsx
src/pages/Settings.jsx
src/pages/Practice.jsx
src/components/Flow.jsx
src/components/AppShell.jsx
src/components/Brand.jsx
src/components/LanguagePills.jsx
src/components/InstallPrompt.jsx
src/components/WakeWordListener.jsx
src/lib/api.js
src/lib/i18nExtra.js
src/lib/voiceio.js
src/lib/officialNumbers.js
scripts/smoke.mjs        browser smoke test + README screenshots
scripts/*-mobile.png, landing-desktop.png  captures used in the README
```

**Major changes**
```
src/App.jsx                 now routes between public/app pages with auth guards
src/main.jsx                BrowserRouter + AppProvider + service worker registration
src/lib/i18n.js             merges i18nExtra, adds {placeholder} filling
src/lib/speech.js           voice typing + reduced rate
src/index.css               product chrome, Lenis, text-size and contrast modes
src/components/CoolDownShield.jsx  reason variants, primary contact name, 1930 buttons
src/components/AnalysisPanel.jsx   daily-limit hint
src/components/ResultScreen.jsx    contact name in alert recap
src/components/DemoCalls.jsx/VoiceCard.jsx/RiskMeter.jsx  unchanged behaviour, reused
index.html                  new favicon/manifest/OG tags
vite.config.js              /api dev proxy
package.json                added server + GSAP/Lenis/router deps
.gitignore                  ignores data/, .db files; node_modules/ and dist/ untracked
Removed: src/components/Header.jsx, public/favicon.svg, public/icons.svg
```

## 4. How to test each feature

### Run it
```bash
docker compose up --build          # http://localhost:3000, no .env needed
# or
npm install && npm run dev:api     # terminal 1 (port 8787)
npm run dev                        # terminal 2 (port 5173)
```
Demo OTP appears in the server log and in the yellow banner on the OTP screen.

### Landing (public)
1. Open `/` at 390px and at desktop width.
2. Headline reveals word by word; scroll: cards stagger, four steps pin and highlight, the meter loops
   Safe → High Risk with the countdown ring, language cards and trust section appear.
3. Hover CTA/cards/nav links (desktop) for lift, tilt and underline-grow; the CTA gets a cursor glow.
4. Enable "reduce motion" in the OS; reload — animation resolves instantly and smooth scrolling stops.

### Login / onboarding / protection
1. Tap **Get started** → enter 10 digits → **Send code on WhatsApp** → demo banner shows the code.
2. Type the 6 digits (auto-advances) → onboarding → name + language → dashboard.
3. Log out from the header, then open `/dashboard` → redirected to `/login`.
4. Request OTP four times for the same number → the fourth is rate-limited for 10 minutes.
5. Enter a wrong OTP five times → "too many attempts"; request a new code to reset.

### Core scam flows (unchanged behaviour)
- **Digital arrest**: demo chip → meter hits High Risk → 15s shield, spoken warning, continue locked.
- **Electricity bill**: shield appears; with a contact added, **Alert Trusted Family Member** shows the
  message addressed to that contact (Priya), then **End Call & Cancel Payment**.
- **QR trap**: shield appears, reason "QR collect" flags, 1930 buttons visible.
- **Nandini milk parlour**: safe review → **Continue to UPI PIN** → keypad → receipt.
- **Language switch**: header pills change the whole app, including spoken warnings and the greeting.

### Assistant
1. Settings → assistant name (e.g. "Ajji").
2. Tap the mic and ask "Is it safe to share OTP?" (or use a browser that supports speech).
   Scam text always takes priority; a payment sentence opens the payment review; other questions show a
   large text reply and speak it in the same language (browser voice in demo mode).
3. Check `/api/assistant/chat` returns `source: "faq"` in demo mode and `"llm"` with a key.

### Wake word
1. Settings → **Wake word** on → allow microphone.
2. Say the assistant name while the app is open → greeting is spoken and listening starts.
3. Lock the phone or close the tab → it cannot listen (note is shown in Settings).

### Profile / settings
- Edit name/photo, change language, save.
- Contacts: add up to 5, mark primary, edit and delete; delete cascade keeps one primary.
- Text size / high contrast apply immediately to every screen.
- Sensitivity low/normal/high changes when the meter escalates (75/60/45).
- Daily limit: pay above it → pause; new payee over ₹2,000 → pause.
- Delete my data removes user, checks, payments, contacts and logs out.

### Extra features
- **Verify caller**: dashboard card → pick organisation → number shown and read aloud; "verify before
  use" warning visible.
- **1930**: dashboard and shield buttons open the dialler.
- **Practice**: 3 rounds, answer by voice (say "stop" / "alert family") or buttons, score out of 3.
- **Weekly summary**: profile → preview text in the chosen language → Send shows demo-mode note.
- **PWA**: install prompt appears (Chrome, HTTPS/localhost), app opens standalone, icons match brand.

## 5. Demo mode vs real keys

| Works in demo mode (no keys) | Needs a real key |
| --- | --- |
| Landing, login, onboarding with on-screen OTP | WhatsApp OTP delivery (Meta / Twilio) |
| Dashboard, stats, checks, contacts | Sarvam Saaras speech-to-text |
| Scam detection, pause, PIN, receipt, alerts preview | Sarvam Bulbul spoken replies |
| Assistant via 20-question FAQ in 3 languages | LLM answers (Sarvam-105B / Gemini / OpenAI) |
| Browser speech recognition and `speechSynthesis` | Real weekly WhatsApp delivery (not implemented) |
| Practice, verify caller, 1930, cool-off, PWA | Hosted Postgres persistence (only for serverless hosts) |

## 6. Known limitations and honest notes

- Wake word only works while KavachPause is open on screen; browsers cannot listen in the background or
  while locked. This is stated in Settings and in the README.
- UPI is simulated. The PIN accepts any four digits; no money, no real UPI integration.
- Family alert and weekly summary are previews; only OTP delivery is wired to WhatsApp.
- Web Speech recognition is uneven for Kannada and depends on the browser vendor; demo chips need no mic.
- Demo OTP is intentionally displayed on screen when WhatsApp keys are absent.
- Detection is rule-based and can miss or over-flag; it is a pause, not a guarantee.
- SQLite in the container is fine locally; serverless hosts need `DATABASE_URL` (Postgres path is
  implemented but was not exercised against a live Postgres here).
- `docker compose up` was not executed in this environment (Docker unavailable). `npm start` serving the
  production build was verified end to end.
- Lighthouse was not measured here; the landing (GSAP) is a separate lazy chunk, assets are local, and
  the app uses ~136 KB gzip JS + ~12 KB gzip CSS. Run Lighthouse once on your machine before submitting.
- OTP rate limiting is per-number in the database, not per IP / behind a shared proxy.

## 7. Third-party dependencies, cost and availability risk

| Dependency | Used for | Cost | Availability risk |
| --- | --- | --- | --- |
| **Sarvam AI** (Saaras + Bulbul) | STT, TTS | Paid per usage; check current pricing; free credits on signup are common | India-focused startup; key quotas and rate limits can change. App falls back to browser APIs. |
| **Meta WhatsApp Cloud API** | OTP delivery | Conversation-based pricing; utility/authentication conversations charged | Template approval required; number quality/limits; can be blocked if reported. Demo mode + Twilio adapter as fallback. |
| **Twilio Verify (WhatsApp)** | OTP delivery | Per verification + WhatsApp fees | Dependent on WhatsApp channel availability in India; account approval needed. |
| **LLM provider** (Sarvam-105B / Gemini / OpenAI) | General answers | Pay-per-token | Rate limits, model deprecations, data-residency questions. FAQ fallback keeps the app usable. |
| **Supabase / Neon Postgres** | Hosted DB for serverless | Free tiers, then paid | Free tiers pause or limit connections. SQLite volume keeps Docker/local working. |
| **GSAP + ScrollTrigger** | Landing animation | Free for this use (standard licence); some plugins are paid — only free ones are used | Low. |
| **Lenis**, React, Vite, Tailwind, Drizzle, Express | App framework | Free / OSS | Low. |
| **better-sqlite3** | SQLite driver | Free | Native module — builds with `python3/make/g++` in the Docker build stage. |

## 8. Suggested next steps

1. Run `docker compose up --build` once and finish a fresh login on your machine.
2. Add real Sarvam + WhatsApp keys in `.env` and test one live OTP in Hindi and Kannada.
3. Wire "Alert family" and the weekly summary to a real WhatsApp template message.
4. Add a native Android wrapper (or Capacitor) for true background wake word and call detection.
5. Add rate limiting per IP and a cleanup job for expired OTP rows.
6. Measure Lighthouse and add a text-input fallback for the assistant for noisy environments.
7. Re-run `node scripts/smoke.mjs` after UI changes so the README screenshots stay current.

## 9. Exact commands before pushing / deploying

Run from the repository root:

```bash
# 1. Sanity checks
npm ci
npm run lint          # expect 0 errors
npm run build         # expect a successful Vite build

# 2. Production smoke test without Docker
npm start             # http://localhost:3000 — log in with the demo OTP

# 3. Container check (Docker required)
docker compose build
docker compose up
# open http://localhost:3000, complete a login, then Ctrl+C

# 4. Review what will be pushed
git status
git log --oneline -5
git diff HEAD --stat

# 5. Push (only when you are happy)
git push origin main
```

Deploying:
- **Docker host / VM:** `docker compose up -d --build`, set `APP_URL`, `JWT_SECRET`, `NODE_ENV=production`
  and any provider keys in `.env`.
- **Vercel:** do not deploy only the static `dist/`. Either deploy the Docker image elsewhere and point a
  Vercel rewrite at it, or move the Express routes to serverless functions and set `DATABASE_URL` to
  Supabase/Neon. Browser cookies need HTTPS, which Vercel provides.
- Never commit `.env`. Only `.env.example` / `example.env` belong in Git.
