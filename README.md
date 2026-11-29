# KavachPause

**Voice-first UPI safety for everyone — pause before you pay.**

Built for the **Build for Bharat** hackathon · Theme: **Everyday access for all**

KavachPause is a working React + Tailwind prototype that lets a person speak a suspicious call or a
payment out loud. It listens for the language of coercion — authority impersonation, deadlines,
arrest threats, and QR "collect" traps — then blocks the UPI PIN screen behind a calming 15-second
pause.

> **No API keys. No backend. No accounts. No `.env` file.**
> Everything runs in the browser using the free Web Speech APIs and a local rules engine.

---

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`). That's it.

```bash
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # oxlint
```

## Try the full story in 30 seconds

1. Tap a **demo voice** chip (microphone not required) — for example
   *"Send ₹25,000 to CBI verification officer immediately or arrest warrant will be issued."*
2. Watch the transcript fill in and the **Coercion Risk Meter** climb to **High Risk**.
3. The **15-Second Pause Shield** opens, blocks the PIN screen, and speaks the warning aloud in your
   selected language. "Continue anyway" stays locked for the full 15 seconds.
4. Tap **Alert Trusted Family Member** to see the instant WhatsApp/SMS preview sent to
   *Daughter — Priya*, then **End Call & Cancel Payment**.
5. Try *"Pay ₹180 to Nandini Milk Parlour"* for the safe path: review → UPI PIN → receipt.

You can also tap the big central microphone and speak in **English, Hindi or Kannada**.

## What it does

### 1. Voice-first input

- Large central **"Tap & Speak to Pay or Check Call"** button.
- Uses `window.SpeechRecognition || window.webkitSpeechRecognition` with `en-IN`, `hi-IN` and
  `kn-IN` (language pills in the header).
- Interim results stream onto the screen, so the risk meter reacts while the person is still speaking.

### 2. One-tap fallback demos

Four chips load a transcript and run the exact same analysis flow, for browsers or venues without
microphone access:

| Demo | Transcript | Verdict |
| --- | --- | --- |
| Digital arrest | Send ₹25,000 to CBI verification officer immediately or arrest warrant will be issued | High risk |
| Utility threat | Pay ₹10 to update electricity bill before power cut in 30 minutes | High risk |
| QR collect trap | Scan QR code and enter PIN to receive ₹8,500 OLX buyer payment | High risk |
| Safe payment | Pay ₹180 to Nandini Milk Parlour | Safe |

### 3. Real-time coercion detector

A local rules engine scores every transcript update (0–100) and extracts the amount and payee:

- **Authority impersonation** — CBI, police, customs, income tax, TRAI, bank officer, court, FIR…
- **Urgency** — immediately, within 30 minutes, last warning, before the power cut…
- **Threats** — arrest, warrant, jail, legal action, disconnection, frozen account…
- **QR-receive trap** — scanning a QR and entering a PIN to *receive* money (which actually pays out)
- **Payment intent** — pay, send, transfer, UPI, amount in ₹
- Understands English, Hindi (Devanagari) and Kannada keywords.

The meter has three plain-language states: **Safe**, **Caution**, **High Risk**. Red flags are shown
in everyday words, with the exact words that triggered them.

### 4. 15-second voice cool-down shield

When High Risk is detected:

- Full-screen calming overlay with a live **15 → 0** countdown ring.
- **Continue anyway** is disabled until the countdown reaches zero.
- Plain-language red flags, amount and payee are shown.
- An automatic spoken warning via `window.speechSynthesis` in the selected language:
  *"Stop. Police, customs, or banks never ask for money or UPI PIN over a phone call."*
- Large, accessible actions: **End Call & Cancel Payment** (green) and
  **Alert Trusted Family Member** (amber), which shows a ready-to-send SMS/WhatsApp preview to
  *Daughter — Priya*.
- Optional voice commands while the shield is open: say **"stop"** / **"रुको"** / **"ನಿಲ್ಲಿಸಿ"** to
  cancel, or **"alert family"** / **"परिवार"** / **"ಕುಟುಂಬ"** to notify Priya.

### 5. PIN + receipt

- The UPI PIN screen uses a large on-screen keypad (also accepts a physical keyboard).
- After a forced "continue anyway", the PIN screen keeps a high-risk reminder visible.
- A simulated receipt confirms the payment with a UPI reference and timestamp.
- Cancelling shows a calm safety screen confirming no money left the account.

## Multilingual support

| Part | English | Hindi | Kannada |
| --- | --- | --- | --- |
| Interface copy | ✅ | ✅ | ✅ |
| Spoken warning | ✅ | ✅ | ✅ |
| Voice input language | `en-IN` | `hi-IN` | `kn-IN` |
| Scam keyword detection | ✅ | ✅ | ✅ |
| Voice commands | ✅ | ✅ | ✅ |

Switch languages with the pills in the header. Flag labels and payee descriptions localise too.

## Browser notes

- Live microphone recognition works best in **Chrome / Edge** and needs `localhost` or HTTPS plus
  microphone permission. Recognised audio may be processed by the browser vendor; KavachPause itself
  sends nothing anywhere and stores no audio.
- **The demo chips always work** and need no microphone — use them for judging or offline demos.
- Speech output depends on voices installed on the device. If a Hindi or Kannada voice is missing,
  the browser may use its default voice; the written warning is always shown.
- Everything is responsive and mobile-first, with reduced-motion support and large tap targets for
  older or first-time smartphone users.

## Project structure

```
src/
  App.jsx                  # flow state machine: home → shield → PIN → result
  index.css                # Tailwind v4 import, theme tokens, voice animations
  lib/
    scamDetector.js        # real-time risk scoring, flag/payee/amount extraction, demo calls
    speech.js              # SpeechRecognition, speechSynthesis, voice-command helpers
    i18n.js                # English / Hindi / Kannada copy + speech language codes
  components/
    Header.jsx             # brand + language switcher
    RiskMeter.jsx          # live Safe / Caution / High Risk meter
    VoiceCard.jsx          # central mic, live transcript
    DemoCalls.jsx          # four fallback voice chips
    AnalysisPanel.jsx      # red flags, amount/payee, review CTA
    CoolDownShield.jsx     # 15-second pause overlay, spoken warning, alerts
    PinScreen.jsx          # accessible UPI PIN keypad
    ResultScreen.jsx       # success receipt and cancellation safety screen
```

Tailwind CSS v4 is wired through `@tailwindcss/vite` in `vite.config.js` and imported with
`@import 'tailwindcss'` in `src/index.css`.

## Prototype limitations

- No real money moves. The PIN accepts any four digits and the payment receipt is simulated.
- The family alert is shown as an on-screen SMS/WhatsApp preview; no real message is sent.
- Detection is intentionally transparent and rule-based — it is a safety nudge, not a guarantee.
  It cannot catch every scam, so the pause is designed to work even when the detector is unsure.

---

Built with React, Vite and Tailwind CSS. Voice-first. Multi-language. Zero API keys.
