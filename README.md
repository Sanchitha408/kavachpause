# KavachPause

**Voice-first UPI safety for everyone — pause before you pay.**

Built for the **Build for Bharat** hackathon (Scaler × Wispr Flow) · Theme: **Everyday access for all**

KavachPause lets a person speak a suspicious call or a payment out loud. It listens for the language
of coercion — authority impersonation, deadlines, arrest threats, and QR "collect" traps — then blocks
the UPI PIN screen behind a calming 15-second pause. If the person asks a question ("Is it safe to
share OTP?"), KavachPause answers in the same language they spoke.

> **No API keys required.** With no `.env` file the whole product still runs: OTPs are shown in demo
> mode, speech uses the browser Web Speech APIs, and the assistant answers from a built-in FAQ.

---

## Screenshots

Captured at 390px from the running app by `node scripts/smoke.mjs` (the same run that asserts the
29 checks below).

| Landing | Login with demo OTP | Dashboard (Kannada) |
| --- | --- | --- |
| <img src="scripts/landing-mobile.png" width="240" alt="Landing page on a phone"> | <img src="scripts/login-otp-mobile.png" width="240" alt="Login with demo OTP banner"> | <img src="scripts/dashboard-mobile.png" width="240" alt="Dashboard in Kannada"> |
| **15-second pause shield** | **Shield actions: family alert, 1930, locked continue** | **Settings: text size and contrast** |
| <img src="scripts/pause-shield-mobile.png" width="240" alt="Pause shield with countdown"> | <img src="scripts/pause-shield-actions-mobile.png" width="240" alt="Pause shield actions and 1930 button"> | <img src="scripts/settings-accessibility-mobile.png" width="240" alt="Text size and contrast settings"> |
| **Practice drill** | **Settings: contacts** | |
| <img src="scripts/practice-mobile.png" width="240" alt="Scam practice drill"> | <img src="scripts/settings-mobile.png" width="240" alt="Emergency contacts settings"> | |

Desktop landing (1440px):

![Landing on desktop](scripts/landing-desktop.png)

---

## Quick start

### Docker (recommended, no `.env` needed)

```bash
docker compose up --build
```

Open <http://localhost:3000>. SQLite lives in the `kavach-data` volume, so accounts survive restarts.

### Local development

```bash
npm install
npm run dev         # Express API on :8787 + Vite app on http://localhost:5173
```

Open <http://localhost:5173>. One command starts both processes (the app proxies `/api` to the
API). If you prefer two terminals, run `npm run dev:api` and `npm run dev:web` separately.

```bash
npm run build      # production build into dist/
npm start          # Express serves dist/ + API on port 3000
npm run lint       # oxlint
```

Node 22+ is required (the SQLite driver and the server use modern Node APIs).

## Try the full story in 60 seconds

1. Open the landing page, tap **Get started**.
2. Enter any valid Indian mobile number, tap **Send code on WhatsApp**.
   No keys are set, so a yellow banner shows the demo OTP. Enter it.
3. Add your name, choose English / हिंदी / ಕನ್ನಡ. You land on the dashboard.
4. Tap a **demo voice** chip — for example *"Send ₹25,000 to CBI verification officer immediately or
   arrest warrant will be issued."*
5. Watch the **Coercion Risk Meter** climb to **High Risk**, then the **15-second pause**. Try
   **Alert Trusted Family Member**, then **End Call & Cancel Payment**.
6. Try the **electricity bill** and **QR collect** chips too, then **Nandini Milk Parlour** for the safe
   path: review → UPI PIN → receipt.
7. Open **Settings**: rename the assistant, add a family contact, change text size, high-contrast mode,
   safety sensitivity and daily limit. Say the assistant's name while the app is open to test the wake
   word (honest limits are explained on the same screen).

## What it does

### Landing page (public)

GSAP + ScrollTrigger with Lenis smooth scrolling: word-by-word hero reveal, staggered scam cards,
a pinned four-step "how it works" section, a looping safe → high-risk meter and countdown ring, and a
language section. All animation is disabled under `prefers-reduced-motion`.

### Login with phone + WhatsApp OTP

- Indian mobile validation, 6-digit OTP with auto-advance boxes and a 30-second resend timer.
- Delivery adapter: **Meta WhatsApp Cloud API**, **Twilio Verify (WhatsApp channel)** or **demo mode**.
- Security: only a hash of the OTP is stored, 5-minute expiry, 5 attempts per OTP, 3 OTP requests per
  number per 10 minutes, JWT in an httpOnly cookie, logout everywhere.
- New users get a one-step onboarding (name + language). Existing users go straight to the dashboard.

### Dashboard

Time-based greeting in the user's language, live voice flow and risk meter, scam calls paused, money
protected, last 5 checks, emergency contacts with one-tap call, official-helpline verification, and a
one-tap **1930** cyber-fraud button.

### Voice assistant

```
mic → scam/coercion engine (always wins) → payment intent → assistant answer
```

- **Speech to text:** Sarvam AI Saaras (auto language detection) with browser Web Speech as fallback.
- **Intent:** high risk → the existing pause shield; payment ("pay ₹180 to Nandini Milk Parlour") →
  the existing safe payment flow; everything else → LLM.
- **LLM:** Sarvam-105B, Gemini or OpenAI via one adapter, with a safety system prompt that never asks
  for or repeats a PIN/OTP/CVV and replies in the user's language and script.
- **Without an LLM key:** a built-in FAQ of 20 common safety questions in English, Hindi and Kannada
  with keyword matching.
- **Text to speech:** Sarvam Bulbul, falling back to `speechSynthesis`. Replies are always shown as
  large on-screen text too.
- Amounts, payees and phone numbers always come from parsed data — never from the model.

### Profile and settings

Profile photo (optional, square-cropped and stored as a data URL), name, read-only phone, language.
Settings cover assistant name, wake word, emergency contacts (up to 5, one primary), language, voice
speed/type, text size (normal/large/extra large), high-contrast mode, safety sensitivity, daily payment
limit, weekly family summary, delete-my-data and logout.

### Extra safety features

- **Verify caller:** local list of official helpline numbers, with a "verify before use" warning and
  read-aloud. Speaking a claim ("someone from SBI called") preselects and reads the official number.
- **1930 + cybercrime.gov.in** on the pause shield and dashboard.
- **New-payee cool-off:** a first payment above ₹2,000 always gets the 15-second pause.
- **Practice drill:** three fake scam calls, a friendly score, voice or buttons.
- **Weekly family summary:** preview + demo-only send to the primary contact.
- **Installable PWA:** manifest, icons, offline shell and an in-app install prompt.

## Demo mode

| Feature | With no keys | With keys |
| --- | --- | --- |
| Login OTP | Code printed in the server log **and** shown in a yellow banner; if WhatsApp delivery fails the same fallback is used, with the reason logged | Sent on WhatsApp (Meta or Twilio) |
| Speech to text | Browser Web Speech API | Sarvam Saaras |
| Spoken replies | Browser `speechSynthesis` | Sarvam Bulbul |
| Assistant | Built-in FAQ (20 questions × 3 languages) | Sarvam-105B / Gemini / OpenAI |
| Weekly summary | Preview only | Adapter present; sending is still preview-only |
| Payments | Simulated | Simulated (no real money, ever) |

The server prints its modes on boot:

```
modes: WhatsApp OTP=demo, voice=browser-fallback, assistant=faq-fallback
```

## Adding real keys

Copy `.env.example` to `.env` (never commit it) and fill what you have. Everything is optional and
independent — for example you can add only `SARVAM_API_KEY` and keep demo OTPs.

```bash
cp .env.example .env
# WhatsApp: WHATSAPP_PROVIDER=meta + WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID
# or       WHATSAPP_PROVIDER=twilio + TWILIO_ACCOUNT_SID/AUTH_TOKEN/VERIFY_SERVICE_SID
# Voice:   SARVAM_API_KEY
# LLM:     LLM_PROVIDER=sarvam|gemini|openai + LLM_API_KEY + LLM_MODEL
# Hosted DB: DATABASE_URL=postgres://...
```

**Database.** Docker uses SQLite by default. For Vercel or any host without a persistent filesystem,
set `DATABASE_URL` to a hosted Postgres (Supabase/Neon). The same Drizzle schema/queries and SQL
migrations run on both; migrations are applied automatically at boot.

**Deploying.** The API and the SPA must run together (cookies + OTP + SQLite). Vercel's static build is
not enough; deploy the Docker image, or a Node host with a hosted Postgres. `dist/` is generated and no
longer committed.

## Project structure

```
server/
  index.js              # Express: API + static dist + SPA fallback
  db/                   # Drizzle schemas (SQLite + Postgres) and SQL migrations
  lib/auth.js           # JWT cookie sessions, OTP hashing, phone validation
  lib/store.js          # shared queries (activity, contacts, stats)
  lib/faq.js            # 20 safety Q&As × 3 languages (offline assistant)
  providers/            # whatsapp.js, sarvam.js (STT/TTS), llm.js
  routes/auth.js        # request/verify OTP, onboarding, me, logout
  routes/app.js         # profile, settings, contacts, checks, payments, summary, voice, assistant
src/
  pages/                # Landing, Login, Onboarding, Dashboard, Profile, Settings, Practice
  components/           # Flow (mic → risk → pause → PIN), shield, brand, PWA prompt, wake word
  context/AppContext    # user, settings, language, translations
  lib/                  # i18n (+ extra copy), scamDetector, speech, voiceio, api, officialNumbers
public/brand/           # official KavachPause logo + generated icon variants
public/manifest.webmanifest, public/sw.js
scripts/smoke.mjs       # Playwright browser smoke test + README screenshots
```

## Multilingual support

| Part | English | Hindi | Kannada |
| --- | --- | --- | --- |
| Interface copy (250+ strings) | ✅ | ✅ | ✅ |
| Spoken warning / assistant | ✅ | ✅ | ✅ |
| Voice input language | `en-IN` | `hi-IN` | `kn-IN` |
| Scam keyword detection | ✅ | ✅ | ✅ |
| FAQ answers | 20 | 20 | 20 |

## Known limitations

- **Websites cannot listen in the background.** The wake word works only while KavachPause is open on
  screen (browser or installed PWA), never when the phone is locked or the app is closed. Always-on wake
  word needs a native Android app.
- **Payments are simulated.** No real UPI, no real PIN, no money movement.
- **Family alerts and weekly summaries are previews.** The WhatsApp adapters are wired for OTP only.
- **Web Speech accuracy varies**, especially in Kannada; demo chips always work without a microphone.
- **Detection is a rule-based nudge**, not a guarantee. The pause is designed to help even when unsure.
- **Demo OTP is visible on screen** while no WhatsApp key is configured — this is intentional for judging.
- **SQLite on Vercel is not persistent**; use `DATABASE_URL` there.
- Docker could not be executed in the authoring environment; see `final_status.md` for verification notes.

---

Built with React, Vite, Tailwind CSS, Express, Drizzle ORM, GSAP and Lenis. Voice-first. Multi-language.
Runs with zero API keys. Team **Sanfinity**.
