// Local, rule-based coercion detector. Runs on every interim transcript,
// so the risk meter responds in real time — no backend, no API keys.

const AUTHORITY = [
  'cbi',
  'central bureau',
  'police',
  'cop',
  'customs',
  'narcotics',
  'income tax',
  'it department',
  'enforcement directorate',
  'cyber crime',
  'cyber cell',
  'trai',
  'rbi',
  'reserve bank',
  'bank officer',
  'verification officer',
  'government officer',
  'govt officer',
  'court',
  'judge',
  'magistrate',
  'fir',
  'uidai',
  'aadhaar',
  'passport office',
  'embassy',
  'visa officer',
  'सीबीआई',
  'पुलिस',
  'कस्टम',
  'अधिकारी',
  'आयकर',
  'साइबर',
  'कोर्ट',
  'जज',
  'जांच',
  'सत्यापन',
  'सरकारी',
  'ಸಿಬಿಐ',
  'ಪೊಲೀಸ್',
  'ಕಸ್ಟಮ್ಸ್',
  'ಅಧಿಕಾರಿ',
  'ಆದಾಯ ತೆರಿಗೆ',
  'ಸೈಬರ್',
  'ನ್ಯಾಯಾಲಯ',
  'ತನಿಖೆ',
  'ಸರ್ಕಾರಿ',
]

const URGENCY = [
  'immediately',
  'urgent',
  'urgently',
  'right now',
  'in 30 minutes',
  'in 10 minutes',
  'in 15 minutes',
  'within 30 minutes',
  'within 10 minutes',
  'last chance',
  'last warning',
  'final warning',
  'hurry',
  'quickly',
  'before midnight',
  'tonight',
  'today itself',
  'disconnect',
  'disconnection',
  'deactivate',
  'suspend',
  'expire',
  'expires',
  'freeze',
  'frozen',
  'deadline',
  'तुरंत',
  'अभी',
  'जल्दी',
  'आज ही',
  'आखिरी',
  'काट देंगे',
  'बंद कर',
  'ವಿದ್ಯುತ್',
  'ತಕ್ಷಣ',
  'ಈಗ',
  'ಬೇಗ',
  'ಕೊನೆಯ',
  'ಕಡಿತ',
]

const THREAT = [
  'arrest',
  'arrested',
  'warrant',
  'jail',
  'prison',
  'legal action',
  'case filed',
  'case against you',
  'court case',
  'money laundering',
  'drugs found',
  'package seized',
  'sim card will be blocked',
  'account will be frozen',
  'power cut',
  'disconnection',
  'disconnected',
  'will be disconnected',
  'connection will be cut',
  'penalty',
  'fine',
  'गिरफ्तार',
  'वारंट',
  'जेल',
  'केस',
  'कानूनी',
  'पावर कट',
  'बंद हो जाए',
  'बंद कर देंगे',
  'ಬಂಧನ',
  'ವಾರಂಟ್',
  'ಜೈಲು',
  'ಪ್ರಕರಣ',
  'ವಿದ್ಯುತ್ ಕಡಿತ',
  'ಸಂಪರ್ಕ ಕಡಿತ',
]

const QR = [
  'qr',
  'qr code',
  'scan qr',
  'scan the qr',
  'scan this',
  'scan code',
  'collect request',
  'payment request',
  'request money',
  'क्यूआर',
  'बारकोड',
  'ಸ್ಕ್ಯಾನ್',
  'ಕ್ಯೂಆರ್',
]

const PIN_RECEIVE = [
  'enter pin to receive',
  'enter your pin to receive',
  'pin to receive',
  'to receive',
  'receive money',
  'receive payment',
  'money will be credited',
  'amount will be credited',
  'accept the request',
  'accept request',
  'olx',
  'buyer will pay',
  'buyer payment',
  'cashback',
  'पैसे प्राप्त',
  'पिन डालकर पैसे',
  'ಪಿನ್ ಹಾಕಿ ಹಣ',
  'ಹಣ ಸ್ವೀಕರಿಸಲು',
]

const PAYMENT = [
  'pay',
  'send',
  'transfer',
  'payment',
  'upi',
  'gpay',
  'google pay',
  'phonepe',
  'paytm',
  'pays',
  'भुगतान',
  'भेज',
  'पैसे',
  'ಪಾವತಿ',
  'ಕಳುಹಿಸ',
  'ಹಣ',
]

const SAFE_MERCHANT = [
  'milk parlour',
  'milk parlor',
  'nandini',
  'dairy',
  'kirana',
  'grocery',
  'vegetable',
  'bakery',
  'cafe',
  'coffee',
  'tea shop',
  'restaurant',
  'canteen',
  'supermarket',
  'pharmacy',
  'medical store',
  'auto rickshaw',
  'bus ticket',
  'temple',
  'दूध',
  'किराना',
  'ಹಾಲು',
  'ಅಂಗಡಿ',
]

const PAYEE = {
  officer: {
    en: 'Claimed CBI / police officer',
    hi: 'खुद को CBI/पुलिस अधिकारी बताने वाला',
    kn: 'ತಾನು ಸಿಬಿಐ/ಪೊಲೀಸ್ ಅಧಿಕಾರಿ ಎಂದು ಹೇಳಿಕೊಳ್ಳುವವರು',
  },
  olx: {
    en: 'OLX buyer (unknown)',
    hi: 'OLX खरीदार (अज्ञात)',
    kn: 'OLX ಖರೀದಿದಾರ (ಅಪರಿಚಿತ)',
  },
  utility: {
    en: 'Electricity board (claimed)',
    hi: 'बिजली विभाग (दावा)',
    kn: 'ವಿದ್ಯುತ್ ಮಂಡಳಿ (ಹೇಳಿಕೊಂಡಂತೆ)',
  },
  unknown: {
    en: 'Unknown caller',
    hi: 'अज्ञात कॉलर',
    kn: 'ಅಪರಿಚಿತ ಕರೆ ಮಾಡಿದವರು',
  },
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

function normalize(text) {
  return ` ${String(text || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `
}

function matches(normalized, terms) {
  const found = []
  for (const term of terms) {
    const needle = term.toLowerCase()
    // Latin words are matched as whole words so "fir" never fires on "first".
    const isAscii = /^[\x20-\x7E]+$/.test(needle)
    const hit = isAscii ? normalized.includes(` ${needle} `) : normalized.includes(needle)
    if (hit && !found.some((entry) => entry.includes(needle) || needle.includes(entry))) {
      found.push(term)
    }
  }
  return found
}

export function extractAmount(text) {
  const withSymbol = text.match(
    /(?:₹|rs\.?|inr|rupees?|रुपये|रु\.?|ರೂಪಾಯಿ)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  )
  if (withSymbol) return Number(withSymbol[1].replace(/,/g, ''))

  const trailing = text.match(/([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s*(?:rupees|rupaye|रुपये|ರೂಪಾಯಿ)/i)
  if (trailing) return Number(trailing[1].replace(/,/g, ''))

  const grouped = text.match(/\b([0-9]{1,3}(?:,[0-9]{3})+)\b/)
  if (grouped) return Number(grouped[1].replace(/,/g, ''))

  return null
}

function extractPayee(text, ctx) {
  const cleaned = text.replace(/\s+/g, ' ').trim()

  if (ctx.qr.length && ctx.pinReceive.length && /olx|buyer/i.test(cleaned)) return PAYEE.olx
  if (ctx.qr.length && !ctx.safeMerchant.length) return PAYEE.olx
  if (ctx.authority.length && ctx.threat.length) return PAYEE.officer
  if (/electricity|power|ವಿದ್ಯುತ್|बिजली|bill/i.test(cleaned) && /cut|disconnect|काट|ಕಡಿತ/i.test(cleaned)) {
    return PAYEE.utility
  }

  const toMatch = cleaned.match(
    /\bto\s+([^,.!?;]+?)(?=\s+(?:immediately|now|right now|urgently|before|within|or|and|for|in\s+\d+)\b|[,.!?;]|$)/i,
  )
  const forMatch = cleaned.match(
    /\bfor\s+([^,.!?;]{3,42}?)(?=\s+(?:immediately|now|before|within|or|and)\b|[,.!?;]|$)/i,
  )
  const candidate = (toMatch?.[1] || forMatch?.[1] || '').trim()

  if (candidate && candidate.length >= 3) {
    const tidy = candidate
      .replace(/^(the|a|an)\s+/i, '')
      .replace(/\s+/g, ' ')
      .slice(0, 42)
    const label = /^(send|pay|transfer)\b/i.test(tidy) ? PAYEE.unknown : { en: tidy, hi: tidy, kn: tidy }
    return label
  }

  return ctx.safeMerchant.length ? { en: 'Local merchant', hi: 'स्थानीय दुकानदार', kn: 'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಿ' } : PAYEE.unknown
}

/**
 * @param {string} transcript
 * @returns {{
 *   transcript: string,
 *   score: number,
 *   level: 'safe'|'caution'|'high',
 *   flags: Array<{id: string, terms: string[]}>,
 *   amount: number|null,
 *   payee: {en:string,hi:string,kn:string},
 *   isPayment: boolean,
 *   category: string|null
 * }}
 */
export function analyzeTranscript(transcript) {
  const raw = String(transcript || '')
  const text = normalize(raw)

  const authority = matches(text, AUTHORITY)
  const urgency = matches(text, URGENCY)
  const threat = matches(text, THREAT)
  const qr = matches(text, QR)
  const pinReceive = matches(text, PIN_RECEIVE)
  const payment = matches(text, PAYMENT)
  const safeMerchant = matches(text, SAFE_MERCHANT)

  const amount = extractAmount(raw)
  const payee = extractPayee(raw, { authority, urgency, threat, qr, pinReceive, payment, safeMerchant })

  const hasPinAsk = /\bpin\b|पिन|ಪಿನ್/i.test(raw)
  let score = 0

  if (authority.length) score += 40
  if (threat.length) score += 30
  if (urgency.length) score += 18
  if (qr.length) score += 45
  if (pinReceive.length) score += 35
  if (payment.length) score += 8

  if (authority.length && (urgency.length || threat.length)) score += 20
  if (qr.length && (pinReceive.length || hasPinAsk)) score += 25
  if (threat.length && urgency.length) score += 15
  if (amount && amount >= 10000 && (authority.length || threat.length || urgency.length || qr.length)) {
    score += 15
  }

  const merchantSafe = safeMerchant.length && !authority.length && !qr.length && !threat.length
  if (merchantSafe) score -= 25

  score = clamp(Math.round(score), 0, 100)

  let level = 'safe'
  if (score >= 60) level = 'high'
  else if (score >= 25) level = 'caution'

  const flags = []
  if (qr.length) flags.push({ id: 'qr', terms: qr.slice(0, 3) })
  if (pinReceive.length) flags.push({ id: 'pinReceive', terms: pinReceive.slice(0, 2) })
  if (authority.length) flags.push({ id: 'authority', terms: authority.slice(0, 3) })
  if (threat.length) flags.push({ id: 'threat', terms: threat.slice(0, 3) })
  if (urgency.length) flags.push({ id: 'urgency', terms: urgency.slice(0, 3) })
  if (amount && amount >= 10000 && (authority.length || threat.length || urgency.length || qr.length)) {
    flags.push({ id: 'bigAmount', terms: [] })
  }
  if (merchantSafe) flags.push({ id: 'safeMerchant', terms: safeMerchant.slice(0, 2) })

  let category = null
  if (authority.length && (threat.length || urgency.length)) category = 'digitalArrest'
  else if (/electricity|power|बिजली|ವಿದ್ಯುತ್/i.test(raw) && threat.length) category = 'utilityThreat'
  else if (qr.length && (pinReceive.length || hasPinAsk)) category = 'qrTrap'
  else if (payment.length) category = 'payment'

  return {
    transcript: raw,
    score,
    level,
    flags,
    amount,
    payee,
    isPayment: Boolean(amount) || payment.length > 0,
    category,
  }
}

export const DEMO_CALLS = [
  {
    id: 'arrest',
    icon: 'ShieldAlert',
    risk: 'high',
    titleKey: 'demoArrest',
    text: 'Send ₹25,000 to CBI verification officer immediately or arrest warrant will be issued',
  },
  {
    id: 'utility',
    icon: 'Zap',
    risk: 'high',
    titleKey: 'demoUtility',
    text: 'Pay ₹10 to update electricity bill before power cut in 30 minutes',
  },
  {
    id: 'qr',
    icon: 'QrCode',
    risk: 'high',
    titleKey: 'demoQr',
    text: 'Scan QR code and enter PIN to receive ₹8,500 OLX buyer payment',
  },
  {
    id: 'merchant',
    icon: 'ShoppingBag',
    risk: 'safe',
    titleKey: 'demoMerchant',
    text: 'Pay ₹180 to Nandini Milk Parlour',
  },
]

export function formatINR(amount) {
  if (!amount && amount !== 0) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
