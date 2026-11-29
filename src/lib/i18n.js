// KavachPause copy — English, Hindi and Kannada.
// Kept fully local so the prototype works with zero API keys.
import { extraCopy } from './i18nExtra'

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', speech: 'en-IN' },
  { code: 'hi', label: 'हिंदी', short: 'हिं', speech: 'hi-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', short: 'ಕ', speech: 'kn-IN' },
]

export const SPEECH_CODES = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
}

export const copy = {
  en: {
    tagline: 'Voice-first UPI safety',
    heroTitle: 'Before you pay, pause.',
    heroSub:
      'Say the call or the payment out loud. KavachPause listens for scam pressure and slows everything down.',
    micIdle: 'Tap & Speak to Pay or Check Call',
    micListening: 'Listening… tap to stop',
    micHint: 'Speak in English, Hindi or Kannada',
    micUnsupported:
      'Microphone is not available in this browser. Use one of the demo voices below — they run the exact same check.',
    micBlocked:
      'Microphone access was blocked. Allow it in your browser, or use a demo voice below.',
    micError: 'We could not hear anything. Please try again or use a demo voice.',

    heardTitle: 'What we heard',
    heardEmpty: 'Your words appear here as you speak.',
    heardTyping: 'Playing a demo voice…',

    simTitle: 'No mic? Tap a demo voice',
    simHint: 'Simulated call transcripts',
    demoHigh: 'High risk',
    demoSafe: 'Safe',
    demoArrest: 'Digital arrest',
    demoUtility: 'Electricity bill',
    demoQr: 'QR collect trap',
    demoMerchant: 'Milk parlour',

    riskTitle: 'Coercion Risk Meter',
    riskSafe: 'Safe',
    riskCaution: 'Caution',
    riskHigh: 'High Risk',
    riskChecking: 'Reading the pressure…',

    flagsTitle: 'Red flags detected',
    flagsEmpty: 'No pressure tactics found in what we heard.',
    flagsClear: 'Nothing risky here. Always check the name before paying.',
    flag_authority: 'Claims to be police, CBI, customs or a bank officer',
    flag_urgency: 'Urgent deadline or pressure to act fast',
    flag_threat: 'Threat of arrest, legal action or disconnection',
    flag_qr: 'QR code “collect” request',
    flag_pinReceive: 'Asking for a UPI PIN to *receive* money',
    flag_bigAmount: 'Large amount going to an unknown person',
    flag_safeMerchant: 'Normal local merchant payment',
    heardTerms: 'Heard',
    amountLabel: 'Amount',
    payeeLabel: 'Paying',
    continuePin: 'Continue to UPI PIN',
    noPayment: 'No payment request found. If they call again, do not share your PIN or OTP.',
    safeMerchantNote: 'Known local merchant — still confirm the name on the next screen.',
    trustTitle: 'Your safety circle',
    trustRelation: 'Daughter — Priya',
    trustNote: 'Alerts arrive here with one tap. No servers involved.',

    cooldownTitle: 'Pause. Take a breath.',
    cooldownSub:
      'This call matches a known scam pattern. Nothing needs to happen in the next 15 seconds.',
    shieldLabel: 'KavachPause Shield',
    secondsLeft: 'seconds left',
    unlockHint: 'Continue is locked until the pause ends',
    unlockReady: 'You can choose to continue now',
    warningLine:
      'Stop. Police, customs, or banks never ask for money or UPI PIN over a phone call.',
    whyTitle: 'Why we stopped you',
    cancelPayment: 'End Call & Cancel Payment',
    alertFamily: 'Alert Trusted Family Member',
    alertSending: 'Sending alert…',
    alertSent: 'Alert sent to Priya',
    alertPreviewTitle: 'Message to Daughter — Priya',
    alertPreviewFooter: 'WhatsApp + SMS · Delivered',
    continueAnyway: 'Continue anyway',
    replayWarning: 'Replay voice warning',
    voiceCommand: 'Say “stop” or “alert family”',
    voiceCommandListening: 'Listening for a command…',
    voiceCommandHeard: 'Heard',
    voiceCommandNoMatch: 'No command heard. Use the buttons or try again.',
    voiceCommandOff: 'Voice commands are not supported here. Use the buttons.',
    callActive: 'Call still connected',
    shieldFootnote: 'Blocked before your UPI PIN screen.',

    pinTitle: 'Enter UPI PIN',
    pinSub: 'Only you should ever see this screen.',
    pinForced: 'You chose to continue after a high-risk warning. Please be sure.',
    pinBack: 'Back',
    pinPay: 'Pay',
    pinDelete: 'Delete last digit',
    pinDots: 'UPI PIN, 4 digits',

    successTitle: 'Payment complete',
    successSub: 'You took a pause and stayed in control.',
    paidTo: 'Paid to',
    upiRef: 'UPI reference',
    paidOn: 'Date',
    home: 'Back to home',

    cancelledTitle: 'Payment cancelled',
    cancelledSub: 'No money left your account. The call was ended.',
    cancelledSubAlert: 'No money left your account. Priya has been notified.',
    cancelledBadge: 'You are safe',
    tryAgain: 'Check another call',
    alertRecap: 'Alert delivered to Daughter — Priya',

    highRiskBadge: 'High risk',
    cautionBadge: 'Caution',
    safeBadge: 'Safe',
    callBadge: 'Incoming call · unknown number',
    reviewTitle: 'Review before paying',
    reviewHint: 'Stay on this screen. Do not share your PIN with anyone on the call.',

    alertPreviewBody:
      '🚨 KavachPause alert: A call is pushing your mother to pay {amount} ({payee}). It matches a digital-arrest scam. The payment was stopped. Please call her now.',

    footerBuilt: 'Built for Build for Bharat · Everyday access for all',
    footerStack: 'No API keys · No backend · Demo voices run offline',
  },

  hi: {
    tagline: 'आवाज़ से UPI सुरक्षा',
    heroTitle: 'भुगतान से पहले, रुकिए।',
    heroSub:
      'कॉल या भुगतान ज़ोर से बोलिए। कवचPause धोखाधड़ी का दबाव सुनकर आपको रोकता है।',
    micIdle: 'बोलने के लिए टैप करें — भुगतान या कॉल जाँच',
    micListening: 'सुन रहे हैं… रोकने के लिए टैप करें',
    micHint: 'अंग्रेज़ी, हिंदी या कन्नड़ में बोलिए',
    micUnsupported:
      'इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। नीचे दी डेमो आवाज़ चुनें — वे वही जाँच चलाती हैं।',
    micBlocked:
      'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में अनुमति दें या नीचे डेमो आवाज़ चुनें।',
    micError: 'कुछ सुनाई नहीं दिया। फिर कोशिश करें या डेमो आवाज़ चुनें।',

    heardTitle: 'हमने यह सुना',
    heardEmpty: 'बोलते ही आपके शब्द यहाँ दिखेंगे।',
    heardTyping: 'डेमो आवाज़ चल रही है…',

    simTitle: 'माइक नहीं है? डेमो आवाज़ चुनें',
    simHint: 'नकली कॉल ट्रांसक्रिप्ट',
    demoHigh: 'उच्च जोखिम',
    demoSafe: 'सुरक्षित',
    demoArrest: 'डिजिटल अरेस्ट',
    demoUtility: 'बिजली बिल',
    demoQr: 'QR कलेक्ट जाल',
    demoMerchant: 'दूध की दुकान',

    riskTitle: 'जोखिम मीटर',
    riskSafe: 'सुरक्षित',
    riskCaution: 'सावधान',
    riskHigh: 'उच्च जोखिम',
    riskChecking: 'दबाव पढ़ा जा रहा है…',

    flagsTitle: 'खतरे के संकेत',
    flagsEmpty: 'जो सुना, उसमें कोई दबाव नहीं मिला।',
    flagsClear: 'यहाँ कुछ भी जोखिम भरा नहीं है। फिर भी नाम जाँच लें।',
    flag_authority: 'खुद को पुलिस, CBI, कस्टम या बैंक अधिकारी बताता है',
    flag_urgency: 'तुरंत करने का दबाव या समय की डरावनी सीमा',
    flag_threat: 'गिरफ्तारी, कानूनी कार्रवाई या कनेक्शन कटने की धमकी',
    flag_qr: 'QR कोड “कलेक्ट” अनुरोध',
    flag_pinReceive: 'पैसे *पाने* के लिए UPI पिन माँगना',
    flag_bigAmount: 'अज्ञात व्यक्ति को बड़ी रकम',
    flag_safeMerchant: 'सामान्य स्थानीय दुकान का भुगतान',
    heardTerms: 'सुना',
    amountLabel: 'राशि',
    payeeLabel: 'भुगतान',
    continuePin: 'UPI पिन दर्ज करें',
    noPayment: 'कोई भुगतान अनुरोध नहीं मिला। दोबारा कॉल आए तो पिन या OTP न बताएँ।',
    safeMerchantNote: 'स्थानीय दुकानदार — अगली स्क्रीन पर नाम ज़रूर जाँचें।',
    trustTitle: 'आपका सुरक्षा घेरा',
    trustRelation: 'बेटी — प्रिया',
    trustNote: 'एक टैप पर सूचना यहाँ पहुँचती है। कोई सर्वर नहीं।',

    cooldownTitle: 'रुकिए। एक गहरी साँस लीजिए।',
    cooldownSub:
      'यह कॉल ज्ञात धोखाधड़ी पैटर्न से मिलती है। अगले 15 सेकंड में कुछ भी करना ज़रूरी नहीं।',
    shieldLabel: 'कवचPause शील्ड',
    secondsLeft: 'सेकंड बाकी',
    unlockHint: 'रुकने तक “आगे बढ़ें” बंद है',
    unlockReady: 'अब आप आगे बढ़ना चुन सकते हैं',
    warningLine:
      'रुकिए। पुलिस, कस्टम या बैंक फोन पर पैसे या UPI पिन कभी नहीं माँगते।',
    whyTitle: 'हमने आपको क्यों रोका',
    cancelPayment: 'कॉल काटें और भुगतान रद्द करें',
    alertFamily: 'परिवार को सतर्क करें',
    alertSending: 'सूचना भेजी जा रही है…',
    alertSent: 'प्रिया को सूचना भेजी गई',
    alertPreviewTitle: 'बेटी — प्रिया को संदेश',
    alertPreviewFooter: 'व्हाट्सएप + SMS · भेज दिया',
    continueAnyway: 'फिर भी आगे बढ़ें',
    replayWarning: 'चेतावनी फिर सुनें',
    voiceCommand: '“रुको” या “परिवार” कहें',
    voiceCommandListening: 'आदेश सुन रहे हैं…',
    voiceCommandHeard: 'सुना',
    voiceCommandNoMatch: 'कोई आदेश नहीं मिला। बटन दबाएँ या फिर कोशिश करें।',
    voiceCommandOff: 'यहाँ आवाज़ आदेश उपलब्ध नहीं। बटन दबाएँ।',
    callActive: 'कॉल अभी जुड़ी है',
    shieldFootnote: 'आपका UPI पिन स्क्रीन खुलने से पहले रोका गया।',

    pinTitle: 'UPI पिन दर्ज करें',
    pinSub: 'यह स्क्रीन सिर्फ़ आपके लिए है।',
    pinForced: 'उच्च जोखिम चेतावनी के बाद आपने आगे बढ़ना चुना। कृपया पक्का करें।',
    pinBack: 'पीछे',
    pinPay: 'भुगतान करें',
    pinDelete: 'आखिरी अंक हटाएँ',
    pinDots: 'UPI पिन, 4 अंक',

    successTitle: 'भुगतान पूरा हुआ',
    successSub: 'आपने रुककर अपना नियंत्रण बनाए रखा।',
    paidTo: 'भुगतान',
    upiRef: 'UPI संदर्भ',
    paidOn: 'दिनांक',
    home: 'होम पर लौटें',

    cancelledTitle: 'भुगतान रद्द',
    cancelledSub: 'आपके खाते से कोई पैसा नहीं गया। कॉल काट दी गई।',
    cancelledSubAlert: 'आपके खाते से कोई पैसा नहीं गया। प्रिया को सूचना भेज दी गई।',
    cancelledBadge: 'आप सुरक्षित हैं',
    tryAgain: 'दूसरी कॉल जाँचें',
    alertRecap: 'बेटी — प्रिया को सूचना भेज दी गई',

    highRiskBadge: 'उच्च जोखिम',
    cautionBadge: 'सावधान',
    safeBadge: 'सुरक्षित',
    callBadge: 'आने वाली कॉल · अज्ञात नंबर',
    reviewTitle: 'भुगतान से पहले जाँचें',
    reviewHint: 'इसी स्क्रीन पर रहें। कॉल पर किसी को पिन न बताएँ।',

    alertPreviewBody:
      '🚨 कवचPause अलर्ट: एक कॉल आपकी माँ पर {amount} ({payee}) देने का दबाव डाल रही है। यह डिजिटल अरेस्ट धोखाधड़ी जैसा है। भुगतान रोका गया। कृपया अभी कॉल करें।',

    footerBuilt: 'Build for Bharat के लिए बनाया · Everyday access for all',
    footerStack: 'कोई API कुंजी नहीं · कोई बैकएंड नहीं · डेमो आवाज़ें ऑफ़लाइन चलती हैं',
  },

  kn: {
    tagline: 'ಧ್ವನಿ ಆಧಾರಿತ UPI ಸುರಕ್ಷತೆ',
    heroTitle: 'ಪಾವತಿಸುವ ಮೊದಲು, ನಿಲ್ಲಿಸಿ.',
    heroSub:
      'ಕರೆ ಅಥವಾ ಪಾವತಿಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ. ಕವಚPause ವಂಚನೆಯ ಒತ್ತಡವನ್ನು ಕೇಳಿ ನಿಮ್ಮನ್ನು ನಿಧಾನಗೊಳಿಸುತ್ತದೆ.',
    micIdle: 'ಮಾತನಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ — ಪಾವತಿ ಅಥವಾ ಕರೆ ಪರಿಶೀಲನೆ',
    micListening: 'ಕೇಳುತ್ತಿದ್ದೇವೆ… ನಿಲ್ಲಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
    micHint: 'ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ',
    micUnsupported:
      'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ಇಲ್ಲ. ಕೆಳಗಿನ ಡೆಮೊ ಧ್ವನಿ ಆಯ್ಕೆಮಾಡಿ — ಅದೇ ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತದೆ.',
    micBlocked:
      'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಸಿಗಲಿಲ್ಲ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಡೆಮೊ ಧ್ವನಿ ಬಳಸಿ.',
    micError: 'ಏನೂ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಡೆಮೊ ಧ್ವನಿ ಬಳಸಿ.',

    heardTitle: 'ನಾವು ಕೇಳಿದ್ದು',
    heardEmpty: 'ನೀವು ಮಾತನಾಡಿದಂತೆ ಪದಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.',
    heardTyping: 'ಡೆಮೊ ಧ್ವನಿ ಚಲಿಸುತ್ತಿದೆ…',

    simTitle: 'ಮೈಕ್ ಇಲ್ಲವೇ? ಡೆಮೊ ಧ್ವನಿ ಆಯ್ಕೆಮಾಡಿ',
    simHint: 'ನಕಲಿ ಕರೆ ಪ್ರತಿಗಳು',
    demoHigh: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    demoSafe: 'ಸುರಕ್ಷಿತ',
    demoArrest: 'ಡಿಜಿಟಲ್ ಬಂಧನ',
    demoUtility: 'ವಿದ್ಯುತ್ ಬಿಲ್',
    demoQr: 'QR ಕಲೆಕ್ಟ್ ಬಲೆ',
    demoMerchant: 'ಹಾಲಿನ ಅಂಗಡಿ',

    riskTitle: 'ಒತ್ತಡದ ಅಪಾಯ ಮೀಟರ್',
    riskSafe: 'ಸುರಕ್ಷಿತ',
    riskCaution: 'ಎಚ್ಚರಿಕೆ',
    riskHigh: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    riskChecking: 'ಒತ್ತಡ ಓದುತ್ತಿದೆ…',

    flagsTitle: 'ಅಪಾಯದ ಸೂಚನೆಗಳು',
    flagsEmpty: 'ಕೇಳಿದ್ದರಲ್ಲಿ ಒತ್ತಡದ ಯಾವುದೇ ಸೂಚನೆ ಸಿಗಲಿಲ್ಲ.',
    flagsClear: 'ಇಲ್ಲಿ ಅಪಾಯವಿಲ್ಲ. ಆದರೂ ಹೆಸರು ಪರಿಶೀಲಿಸಿ.',
    flag_authority: 'ತಾನು ಪೊಲೀಸ್, ಸಿಬಿಐ, ಕಸ್ಟಮ್ಸ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ ಎಂದು ಹೇಳಿಕೊಳ್ಳುತ್ತಾನೆ',
    flag_urgency: 'ತಕ್ಷಣ ಮಾಡುವ ಒತ್ತಡ ಅಥವಾ ಭಯದ ಗಡುವು',
    flag_threat: 'ಬಂಧನ, ಕಾನೂನು ಕ್ರಮ ಅಥವಾ ಸಂಪರ್ಕ ಕಡಿತದ ಬೆದರಿಕೆ',
    flag_qr: 'QR ಕೋಡ್ “ಕಲೆಕ್ಟ್” ವಿನಂತಿ',
    flag_pinReceive: 'ಹಣ *ಪಡೆಯಲು* UPI ಪಿನ್ ಕೇಳುತ್ತಿದ್ದಾರೆ',
    flag_bigAmount: 'ಅಪರಿಚಿತ ವ್ಯಕ್ತಿಗೆ ದೊಡ್ಡ ಮೊತ್ತ',
    flag_safeMerchant: 'ಸಾಮಾನ್ಯ ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಿ ಪಾವತಿ',
    heardTerms: 'ಕೇಳಿದ್ದು',
    amountLabel: 'ಮೊತ್ತ',
    payeeLabel: 'ಪಾವತಿ',
    continuePin: 'UPI ಪಿನ್ ನಮೂದಿಸಿ',
    noPayment: 'ಪಾವತಿ ವಿನಂತಿ ಕಂಡುಬಂದಿಲ್ಲ. ಮತ್ತೆ ಕರೆ ಬಂದರೆ ಪಿನ್ ಅಥವಾ OTP ಹೇಳಬೇಡಿ.',
    safeMerchantNote: 'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಿ — ಮುಂದಿನ ಪರದೆಯಲ್ಲಿ ಹೆಸರು ಖಚಿತಪಡಿಸಿ.',
    trustTitle: 'ನಿಮ್ಮ ಸುರಕ್ಷತಾ ವಲಯ',
    trustRelation: 'ಮಗಳು — ಪ್ರಿಯಾ',
    trustNote: 'ಒಂದು ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಎಚ್ಚರಿಕೆ ಇಲ್ಲಿ ತಲುಪುತ್ತದೆ. ಸರ್ವರ್ ಬೇಕಿಲ್ಲ.',

    cooldownTitle: 'ನಿಲ್ಲಿಸಿ. ಒಂದು ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ.',
    cooldownSub:
      'ಈ ಕರೆ ತಿಳಿದಿರುವ ವಂಚನೆ ಮಾದರಿಗೆ ಹೋಲುತ್ತದೆ. ಮುಂದಿನ 15 ಸೆಕೆಂಡಿನಲ್ಲಿ ಏನನ್ನೂ ಮಾಡಬೇಕಿಲ್ಲ.',
    shieldLabel: 'ಕವಚPause ಶೀಲ್ಡ್',
    secondsLeft: 'ಸೆಕೆಂಡು ಬಾಕಿ',
    unlockHint: 'ವಿರಾಮ ಮುಗಿಯುವವರೆಗೆ “ಮುಂದುವರಿಸಿ” ಲಾಕ್ ಆಗಿದೆ',
    unlockReady: 'ಈಗ ನೀವು ಮುಂದುವರಿಯುವುದನ್ನು ಆಯ್ಕೆಮಾಡಬಹುದು',
    warningLine:
      'ನಿಲ್ಲಿಸಿ. ಪೊಲೀಸ್, ಕಸ್ಟಮ್ಸ್ ಅಥವಾ ಬ್ಯಾಂಕ್‌ಗಳು ಫೋನ್‌ನಲ್ಲಿ ಹಣ ಅಥವಾ UPI ಪಿನ್ ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ.',
    whyTitle: 'ನಿಮ್ಮನ್ನು ಏಕೆ ನಿಲ್ಲಿಸಿದೆವು',
    cancelPayment: 'ಕರೆ ಕಡಿತಗೊಳಿಸಿ ಮತ್ತು ಪಾವತಿ ರದ್ದುಮಾಡಿ',
    alertFamily: 'ಕುಟುಂಬಕ್ಕೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ',
    alertSending: 'ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸುತ್ತಿದೆ…',
    alertSent: 'ಪ್ರಿಯಾಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ',
    alertPreviewTitle: 'ಮಗಳು — ಪ್ರಿಯಾಗೆ ಸಂದೇಶ',
    alertPreviewFooter: 'ವಾಟ್ಸಪ್ + SMS · ತಲುಪಿದೆ',
    continueAnyway: 'ಹೇಗಿದ್ದರೂ ಮುಂದುವರಿಸಿ',
    replayWarning: 'ಎಚ್ಚರಿಕೆ ಮತ್ತೆ ಕೇಳಿ',
    voiceCommand: '“ನಿಲ್ಲಿಸಿ” ಅಥವಾ “ಕುಟುಂಬ” ಎನ್ನಿ',
    voiceCommandListening: 'ಆದೇಶ ಕೇಳುತ್ತಿದೆ…',
    voiceCommandHeard: 'ಕೇಳಿದ್ದು',
    voiceCommandNoMatch: 'ಆದೇಶ ಸಿಗಲಿಲ್ಲ. ಬಟನ್ ಬಳಸಿ ಅಥವಾ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    voiceCommandOff: 'ಇಲ್ಲಿ ಧ್ವನಿ ಆದೇಶ ಬೆಂಬಲವಿಲ್ಲ. ಬಟನ್ ಬಳಸಿ.',
    callActive: 'ಕರೆ ಇನ್ನೂ ಸಂಪರ್ಕದಲ್ಲಿದೆ',
    shieldFootnote: 'ನಿಮ್ಮ UPI ಪಿನ್ ಪರದೆ ತೆರೆಯುವ ಮೊದಲೇ ತಡೆಯಲಾಗಿದೆ.',

    pinTitle: 'UPI ಪಿನ್ ನಮೂದಿಸಿ',
    pinSub: 'ಈ ಪರದೆ ನಿಮಗೆ ಮಾತ್ರ.',
    pinForced: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಎಚ್ಚರಿಕೆಯ ನಂತರ ನೀವು ಮುಂದುವರಿಯಲು ಆಯ್ಕೆಮಾಡಿದ್ದೀರಿ. ಖಚಿತಪಡಿಸಿ.',
    pinBack: 'ಹಿಂದೆ',
    pinPay: 'ಪಾವತಿಸಿ',
    pinDelete: 'ಕೊನೆಯ ಅಂಕಿ ಅಳಿಸಿ',
    pinDots: 'UPI ಪಿನ್, 4 ಅಂಕಿಗಳು',

    successTitle: 'ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿದೆ',
    successSub: 'ನೀವು ನಿಲ್ಲಿಸಿ ನಿಮ್ಮ ನಿಯಂತ್ರಣ ಉಳಿಸಿಕೊಂಡಿದ್ದೀರಿ.',
    paidTo: 'ಪಾವತಿ',
    upiRef: 'UPI ಉಲ್ಲೇಖ',
    paidOn: 'ದಿನಾಂಕ',
    home: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',

    cancelledTitle: 'ಪಾವತಿ ರದ್ದಾಗಿದೆ',
    cancelledSub: 'ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗಿಲ್ಲ. ಕರೆ ಕಡಿತಗೊಂಡಿದೆ.',
    cancelledSubAlert: 'ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗಿಲ್ಲ. ಪ್ರಿಯಾಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ.',
    cancelledBadge: 'ನೀವು ಸುರಕ್ಷಿತವಾಗಿದ್ದೀರಿ',
    tryAgain: 'ಇನ್ನೊಂದು ಕರೆ ಪರಿಶೀಲಿಸಿ',
    alertRecap: 'ಮಗಳು — ಪ್ರಿಯಾಗೆ ಎಚ್ಚರಿಕೆ ತಲುಪಿದೆ',

    highRiskBadge: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    cautionBadge: 'ಎಚ್ಚರಿಕೆ',
    safeBadge: 'ಸುರಕ್ಷಿತ',
    callBadge: 'ಬರುತ್ತಿರುವ ಕರೆ · ಅಪರಿಚಿತ ಸಂಖ್ಯೆ',
    reviewTitle: 'ಪಾವತಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ',
    reviewHint: 'ಈ ಪರದೆಯಲ್ಲೇ ಇರಿ. ಕರೆಯಲ್ಲಿರುವವರಿಗೆ ಪಿನ್ ಹೇಳಬೇಡಿ.',

    alertPreviewBody:
      '🚨 ಕವಚPause ಎಚ್ಚರಿಕೆ: ಒಂದು ಕರೆ ನಿಮ್ಮ ಅಮ್ಮನಿಗೆ {amount} ({payee}) ಪಾವತಿಸಲು ಒತ್ತಡ ಹಾಕುತ್ತಿದೆ. ಇದು ಡಿಜಿಟಲ್ ಬಂಧನ ವಂಚನೆಯಂತಿದೆ. ಪಾವತಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಈಗ ಕರೆ ಮಾಡಿ.',

    footerBuilt: 'Build for Bharat ಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ · Everyday access for all',
    footerStack: 'API ಕೀ ಬೇಕಿಲ್ಲ · ಬ್ಯಾಕೆಂಡ್ ಇಲ್ಲ · ಡೆಮೊ ಧ್ವನಿಗಳು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಚಲಿಸುತ್ತವೆ',
  },
}

// Product copy (landing, auth, dashboard, settings) lives in i18nExtra.js.
for (const code of ['en', 'hi', 'kn']) Object.assign(copy[code], extraCopy[code])

export function translate(lang, key) {
  return copy[lang]?.[key] ?? copy.en[key] ?? key
}

/** Fill {placeholders} in a translated string. */
export function fill(template, vars = {}) {
  return String(template || '').replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] === undefined ? match : String(vars[name]),
  )
}
