// Local list of official helpline numbers.
// IMPORTANT: "verify before use" — numbers change. Always confirm on the
// organisation's official website before relying on one of these.
export const CLAIM_KEYWORDS = {
  sbi: ['sbi', 'state bank', 'एसबीआई', 'ಎಸ್ಬಿಐ'],
  hdfc: ['hdfc', 'एचडीएफसी'],
  icici: ['icici', 'आईसीआईसीआई'],
  police: ['police', 'cbi', 'cop', 'inspector', 'पुलिस', 'सीबीआई', 'ಪೊಲೀಸ್', 'ಸಿಬಿಐ'],
  cyber: ['cyber crime', 'cyber cell', 'साइबर'],
  electricity: ['electricity', 'bescom', 'power board', 'बिजली', 'ವಿದ್ಯುತ್'],
  trai: ['trai', 'telecom', 'sim card', 'टेलीकॉम'],
  uidai: ['aadhaar', 'uidai', 'आधार', 'ಆಧಾರ್'],
  insurance: ['insurance', 'policy', 'irdai', 'बीमा', 'ವಿಮೆ'],
}

/** Detect which organisation a caller claimed to be from. */
export function detectClaim(text) {
  const haystack = ` ${String(text || '').toLowerCase()} `
  for (const [id, words] of Object.entries(CLAIM_KEYWORDS)) {
    if (words.some((word) => haystack.includes(word.toLowerCase()))) return id
  }
  return null
}

export const OFFICIAL_NUMBERS = [
  {
    id: 'sbi',
    labelKey: 'verify_sbi',
    number: '1800112211',
    display: '1800 11 2211',
    website: 'https://sbi.co.in',
  },
  {
    id: 'hdfc',
    labelKey: 'verify_hdfc',
    number: '18002026161',
    display: '1800 202 6161',
    website: 'https://www.hdfcbank.com',
  },
  {
    id: 'icici',
    labelKey: 'verify_icici',
    number: '18001080',
    display: '1800 1080',
    website: 'https://www.icicibank.com',
  },
  {
    id: 'police',
    labelKey: 'verify_police',
    number: '100',
    display: '100',
    website: 'https://www.india.gov.in',
  },
  {
    id: 'cyber',
    labelKey: 'verify_cyber',
    number: '1930',
    display: '1930',
    website: 'https://cybercrime.gov.in',
  },
  {
    id: 'electricity',
    labelKey: 'verify_electricity',
    number: '1912',
    display: '1912',
    website: 'https://bescom.karnataka.gov.in',
  },
  {
    id: 'trai',
    labelKey: 'verify_trai',
    number: '1800110420',
    display: '1800 110 420',
    website: 'https://www.trai.gov.in',
  },
  {
    id: 'uidai',
    labelKey: 'verify_uidai',
    number: '1947',
    display: '1947',
    website: 'https://uidai.gov.in',
  },
  {
    id: 'insurance',
    labelKey: 'verify_insurance',
    number: '155255',
    display: '155255',
    website: 'https://irdai.gov.in',
  },
]
