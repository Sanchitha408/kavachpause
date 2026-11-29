// Offline assistant brain: ~20 common safety questions in English, Hindi and
// Kannada with keyword matching. Used whenever no LLM key is configured.

export const FAQ = [
  {
    id: 'share-otp',
    keywords: ['otp', 'share otp', 'code', 'ओटीपी', 'ओटीपी बताऊँ', 'ಒಟಿಪಿ', 'ಒಟಿಪಿ ಹೇಳ'],
    answer: {
      en: 'Never share an OTP with anyone. No bank, police officer or company will ever ask for it. If someone asks, end the call and call 1930.',
      hi: 'ओटीपी किसी को न बताएँ। बैंक, पुलिस या कोई कंपनी कभी ओटीपी नहीं माँगती। कोई माँगे तो कॉल काटें और 1930 पर कॉल करें।',
      kn: 'OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ. ಬ್ಯಾಂಕ್, ಪೊಲೀಸ್ ಅಥವಾ ಯಾವುದೇ ಕಂಪನಿ OTP ಕೇಳುವುದಿಲ್ಲ. ಯಾರಾದರೂ ಕೇಳಿದರೆ ಕರೆ ಕಡಿತಗೊಳಿಸಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
    },
  },
  {
    id: 'share-pin',
    keywords: ['pin', 'upi pin', 'password', 'cvv', 'पिन', 'पासवर्ड', 'ಪಿನ್', 'ಪಾಸ್ವರ್ಡ್'],
    answer: {
      en: 'Your UPI PIN is only for sending money. Enter it only on the UPI app screen, never on a call or a link. Nobody needs your PIN to send you money.',
      hi: 'UPI पिन सिर्फ़ पैसे भेजने के लिए है। इसे केवल UPI ऐप की स्क्रीन पर डालें, कॉल या लिंक पर कभी नहीं। पैसे भेजने के लिए किसी को आपका पिन नहीं चाहिए।',
      kn: 'UPI ಪಿನ್ ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ. ಅದನ್ನು UPI ಆ್ಯಪ್ ಪರದೆಯಲ್ಲಿ ಮಾತ್ರ ಹಾಕಿ, ಕರೆ ಅಥವಾ ಲಿಂಕ್ನಲ್ಲಿ ಎಂದಿಗೂ ಇಲ್ಲ. ಹಣ ಕಳುಹಿಸಲು ನಿಮ್ಮ ಪಿನ್ ಯಾರಿಗೂ ಬೇಕಿಲ್ಲ.',
    },
  },
  {
    id: 'block-number',
    keywords: ['block', 'block number', 'ब्लॉक', 'नंबर बंद', 'ಬ್ಲಾಕ್', 'ಸಂಖ್ಯೆ ನಿರ್ಬಂಧ'],
    answer: {
      en: 'To block a number, open the call log, tap the number, then choose Block or Report spam. Also report the fraud to 1930.',
      hi: 'नंबर ब्लॉक करने के लिए कॉल लॉग खोलें, नंबर पर टैप करें और Block या Report spam चुनें। साथ ही 1930 पर धोखाधड़ी की शिकायत करें।',
      kn: 'ಸಂಖ್ಯೆ ಬ್ಲಾಕ್ ಮಾಡಲು ಕಾಲ್ ಲಾಗ್ ತೆರೆಯಿರಿ, ಸಂಖ್ಯೆಯನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ, Block ಅಥವಾ Report spam ಆಯ್ಕೆಮಾಡಿ. ಜೊತೆಗೆ 1930 ಗೆ ವಂಚನೆ ದೂರು ನೀಡಿ.',
    },
  },
  {
    id: 'police-arrest-call',
    keywords: ['police', 'arrest', 'cbi', 'digital arrest', 'पुलिस', 'गिरफ्तार', 'सीबीआई', 'ಪೊಲೀಸ್', 'ಬಂಧನ', 'ಸಿಬಿಐ'],
    answer: {
      en: 'Police never arrest or fine anyone over a video call, and never ask for money. This is the digital arrest scam. Stop the call and tell a family member now.',
      hi: 'पुलिस वीडियो कॉल पर कभी गिरफ्तार नहीं करती और पैसे नहीं माँगती। यह डिजिटल अरेस्ट धोखाधड़ी है। कॉल बंद करें और अभी परिवार को बताएँ।',
      kn: 'ಪೊಲೀಸರು ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ ಬಂಧಿಸುವುದಿಲ್ಲ, ಹಣ ಕೇಳುವುದಿಲ್ಲ. ಇದು ಡಿಜಿಟಲ್ ಬಂಧನ ವಂಚನೆ. ಕರೆ ನಿಲ್ಲಿಸಿ, ಈಗಲೇ ಕುಟುಂಬಕ್ಕೆ ಹೇಳಿ.',
    },
  },
  {
    id: 'electricity-bill',
    keywords: ['electricity', 'bill', 'power', 'बिजली', 'बिल', 'ವಿದ್ಯುತ್', 'ಬಿಲ್'],
    answer: {
      en: 'Electricity boards never call to collect a bill on a personal number or send a payment link. Pay only on your board’s official app or website. For BESCOM call 1912.',
      hi: 'बिजली विभाग कभी निजी नंबर से बिल नहीं माँगता या भुगतान लिंक नहीं भेजता। केवल आधिकारिक ऐप या वेबसाइट पर भुगतान करें। BESCOM के लिए 1912 पर कॉल करें।',
      kn: 'ವಿದ್ಯುತ್ ಮಂಡಳಿ ಎಂದಿಗೂ ವೈಯಕ್ತಿಕ ಸಂಖ್ಯೆಯಿಂದ ಬಿಲ್ ಕೇಳುವುದಿಲ್ಲ ಅಥವಾ ಪಾವತಿ ಲಿಂಕ್ ಕಳುಹಿಸುವುದಿಲ್ಲ. ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ವೆಬ್ಸೈಟ್ನಲ್ಲಿ ಮಾತ್ರ ಪಾವತಿಸಿ. BESCOM ಗೆ 1912 ಕರೆ ಮಾಡಿ.',
    },
  },
  {
    id: 'qr-receive',
    keywords: ['qr', 'scan', 'receive money', 'collect', 'क्यूआर', 'स्कैन', 'पैसे प्राप्त', 'ಕ್ಯೂಆರ್', 'ಸ್ಕ್ಯಾನ್', 'ಹಣ ಸ್ವೀಕರಿಸ'],
    answer: {
      en: 'Scanning a QR code and entering your PIN always sends money out, it never receives money. If someone says “scan to receive”, it is a scam. Do not scan.',
      hi: 'QR स्कैन करके पिन डालने से पैसे हमेशा जाते हैं, आते नहीं। कोई कहे “पैसे पाने के लिए स्कैन करें” तो वह धोखाधड़ी है। स्कैन न करें।',
      kn: 'QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಿನ್ ಹಾಕಿದರೆ ಹಣ ಯಾವಾಗಲೂ ಹೋಗುತ್ತದೆ, ಬರುವುದಿಲ್ಲ. “ಹಣ ಪಡೆಯಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ” ಎಂದರೆ ಅದು ವಂಚನೆ. ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ.',
    },
  },
  {
    id: 'report-fraud',
    keywords: ['report', 'complaint', 'fraud', 'cheated', 'शिकायत', 'धोखा', 'ದೂರು', 'ವಂಚನೆ'],
    answer: {
      en: 'Call the national cyber fraud helpline 1930 immediately, or file a complaint at cybercrime.gov.in. Report fast, within a few hours money can still be held.',
      hi: 'तुरंत राष्ट्रीय साइबर धोखाधड़ी हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर शिकायत दर्ज करें। जल्दी शिकायत करें, कुछ घंटों में पैसा रुक सकता है।',
      kn: 'ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ cybercrime.gov.in ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ. ಬೇಗ ದೂರು ನೀಡಿ, ಕೆಲವು ಗಂಟೆಗಳಲ್ಲಿ ಹಣ ತಡೆಯಬಹುದು.',
    },
  },
  {
    id: 'helpline-1930',
    keywords: ['1930', 'helpline', 'cyber helpline', 'हेल्पलाइन', 'हॉटलाइन', 'ಸಹಾಯವಾಣಿ'],
    answer: {
      en: 'India’s cyber fraud helpline is 1930, free and available 24 hours. You can also report online at cybercrime.gov.in.',
      hi: 'भारत की साइबर धोखाधड़ी हेल्पलाइन 1930 है, नि:शुल्क और 24 घंटे उपलब्ध। cybercrime.gov.in पर भी शिकायत कर सकते हैं।',
      kn: 'ಭಾರತದ ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯವಾಣಿ 1930, ಉಚಿತ ಮತ್ತು 24 ಗಂಟೆ ಲಭ್ಯ. cybercrime.gov.in ನಲ್ಲೂ ದೂರು ನೀಡಬಹುದು.',
    },
  },
  {
    id: 'what-is-digital-arrest',
    keywords: ['what is digital arrest', 'digital arrest kya', 'डिजिटल अरेस्ट क्या', 'ಡಿಜಿಟಲ್ ಬಂಧನ ಎಂದರೇನು'],
    answer: {
      en: 'In a digital arrest scam, a fake officer keeps you on a video call and threatens arrest until you pay. Real courts send written notices, never video-call demands.',
      hi: 'डिजिटल अरेस्ट में नकली अधिकारी वीडियो कॉल पर रोककर गिरफ्तारी की धमकी देता है जब तक पैसे न दें। असली अदालत लिखित नोटिस भेजती है, वीडियो कॉल पर पैसे नहीं माँगती।',
      kn: 'ಡಿಜಿಟಲ್ ಬಂಧನದಲ್ಲಿ ನಕಲಿ ಅಧಿಕಾರಿ ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ ಹಣ ಕೊಡುವವರೆಗೆ ಬಂಧನದ ಬೆದರಿಕೆ ಹಾಕುತ್ತಾನೆ. ನಿಜವಾದ ನ್ಯಾಯಾಲಯ ಲಿಖಿತ ನೋಟಿಸ್ ಕಳುಹಿಸುತ್ತದೆ, ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'bank-details',
    keywords: ['bank details', 'account number', 'card number', 'ifsc', 'बैंक विवरण', 'खाता संख्या', 'ಬ್ಯಾಂಕ್ ವಿವರ', 'ಖಾತೆ ಸಂಖ್ಯೆ'],
    answer: {
      en: 'Give your account or card details only inside your bank’s own app. A genuine bank already knows them and will never ask on a call.',
      hi: 'अपने खाते या कार्ड की जानकारी केवल बैंक के अपने ऐप में दें। असली बैंक को यह पहले से पता है और कॉल पर कभी नहीं माँगेगा।',
      kn: 'ನಿಮ್ಮ ಖಾತೆ ಅಥವಾ ಕಾರ್ಡ್ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ನಲ್ಲಿ ಮಾತ್ರ ನೀಡಿ. ನಿಜವಾದ ಬ್ಯಾಂಕ್ಗೆ ಅವು ತಿಳಿದಿವೆ, ಕರೆಯಲ್ಲಿ ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'money-sent',
    keywords: ['money sent', 'already paid', 'lost money', 'पैसे जा चुके', 'पैसे कट गए', 'ಹಣ ಹೋಯಿತು', 'ಹಣ ಕಳೆದು'],
    answer: {
      en: 'Call 1930 right away and tell your bank to freeze the transaction. Also inform your family. Reporting in the first hours gives the best chance of getting money back.',
      hi: 'तुरंत 1930 पर कॉल करें और बैंक से लेन-देन रोकने को कहें। परिवार को भी बताएँ। शुरुआती घंटों में शिकायत से पैसा वापस मिलने की संभावना सबसे अधिक है।',
      kn: 'ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ವಹಿವಾಟು ನಿಲ್ಲಿಸಲು ಬ್ಯಾಂಕ್ ಹೇಳಿ. ಕುಟುಂಬಕ್ಕೂ ತಿಳಿಸಿ. ಮೊದಲ ಗಂಟೆಗಳಲ್ಲಿ ದೂರು ನೀಡಿದರೆ ಹಣ ಮರಳಿ ಸಿಗುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು.',
    },
  },
  {
    id: 'kyc-call',
    keywords: ['kyc', 'update kyc', 'केवाईसी', 'ಕೆವೈಸಿ'],
    answer: {
      en: 'Banks never ask for KYC over a phone call, link or video. Complete KYC only at your branch or in the official bank app.',
      hi: 'बैंक फोन कॉल, लिंक या वीडियो पर KYC नहीं माँगता। KYC केवल शाखा में या आधिकारिक बैंक ऐप में पूरा करें।',
      kn: 'ಬ್ಯಾಂಕ್ ಕರೆ, ಲಿಂಕ್ ಅಥವಾ ವೀಡಿಯೊದಲ್ಲಿ KYC ಕೇಳುವುದಿಲ್ಲ. KYC ಅನ್ನು ಶಾಖೆಯಲ್ಲಿ ಅಥವಾ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ನಲ್ಲಿ ಮಾತ್ರ ಪೂರ್ಣಗೊಳಿಸಿ.',
    },
  },
  {
    id: 'lottery-prize',
    keywords: ['lottery', 'prize', 'winner', 'lucky draw', 'लॉटरी', 'इनाम', 'ಲಾಟರಿ', 'ಬಹುಮಾನ'],
    answer: {
      en: 'You cannot win a lottery you never entered. Any prize that needs a fee, tax or OTP is a scam. Do not pay anything.',
      hi: 'जिस लॉटरी में भाग नहीं लिया, उसे जीत नहीं सकते। जिस इनाम के लिए शुल्क, टैक्स या ओटीपी चाहिए, वह धोखाधड़ी है। कुछ न दें।',
      kn: 'ನೀವು ಭಾಗವಹಿಸದ ಲಾಟರಿ ಗೆಲ್ಲಲು ಸಾಧ್ಯವಿಲ್ಲ. ಶುಲ್ಕ, ತೆರಿಗೆ ಅಥವಾ OTP ಕೇಳುವ ಬಹುಮಾನ ವಂಚನೆ. ಏನನ್ನೂ ಪಾವತಿಸಬೇಡಿ.',
    },
  },
  {
    id: 'bank-officer-call',
    keywords: ['bank officer', 'bank called', 'बैंक अधिकारी', 'बैंक से कॉल', 'ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ', 'ಬ್ಯಾಂಕ್ ಕರೆ'],
    answer: {
      en: 'Hang up and call your bank on the number printed on your card or passbook. A real officer will understand, a fake one will pressure you.',
      hi: 'कॉल काटें और कार्ड या पासबुक पर छपे नंबर पर बैंक को कॉल करें। असली अधिकारी समझेगा, नकली दबाव डालेगा।',
      kn: 'ಕರೆ ಕಡಿತಗೊಳಿಸಿ, ನಿಮ್ಮ ಕಾರ್ಡ್ ಅಥವಾ ಪಾಸ್ಬುಕ್ನಲ್ಲಿರುವ ಸಂಖ್ಯೆಗೆ ಬ್ಯಾಂಕ್ ಕರೆ ಮಾಡಿ. ನಿಜವಾದ ಅಧಿಕಾರಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಾರೆ, ನಕಲಿ ಒತ್ತಡ ಹಾಕುತ್ತಾರೆ.',
    },
  },
  {
    id: 'safe-upi',
    keywords: ['safe', 'how to pay safely', 'upi safety', 'सुरक्षित', 'सुरक्षित भुगतान', 'ಸುರಕ್ಷಿತ', 'ಸುರಕ್ಷಿತ ಪಾವತಿ'],
    answer: {
      en: 'Before paying, check the payee name, the amount and that you are inside your own UPI app. Start small with a new payee and never pay under pressure.',
      hi: 'भुगतान से पहले नाम, रकम जाँचें और देखें कि आप अपने UPI ऐप में हैं। नए व्यक्ति को पहले छोटी रकम भेजें और दबाव में कभी भुगतान न करें।',
      kn: 'ಪಾವತಿಸುವ ಮೊದಲು ಹೆಸರು, ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನೀವು ನಿಮ್ಮ UPI ಆ್ಯಪ್ನಲ್ಲಿದ್ದೀರಿ ಎಂದು ಖಚಿತಪಡಿಸಿ. ಹೊಸ ವ್ಯಕ್ತಿಗೆ ಮೊದಲು ಸಣ್ಣ ಮೊತ್ತ ಕಳುಹಿಸಿ, ಒತ್ತಡದಲ್ಲಿ ಎಂದಿಗೂ ಪಾವತಿಸಬೇಡಿ.',
    },
  },
  {
    id: 'check-payment',
    keywords: ['check payment', 'verify payee', 'payee name', 'भुगतान जाँच', 'नाम जाँच', 'ಪಾವತಿ ಪರಿಶೀಲನೆ', 'ಹೆಸರು ಪರಿಶೀಲಿಸ'],
    answer: {
      en: 'KavachPause shows the amount and payee before the PIN screen. Read the payee name aloud and make sure it matches the person or shop you mean.',
      hi: 'कवचPause पिन स्क्रीन से पहले रकम और नाम दिखाता है। नाम ज़ोर से पढ़ें और देखें कि वह उसी व्यक्ति या दुकान का है।',
      kn: 'ಕವಚPause ಪಿನ್ ಪರದೆಯ ಮೊದಲು ಮೊತ್ತ ಮತ್ತು ಹೆಸರು ತೋರಿಸುತ್ತದೆ. ಹೆಸರನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ, ಅದು ನೀವು ಉದ್ದೇಶಿಸಿದ ವ್ಯಕ್ತಿ ಅಥವಾ ಅಂಗಡಿಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿ.',
    },
  },
  {
    id: 'account-frozen',
    keywords: ['frozen', 'account blocked', 'account freeze', 'खाता बंद', 'फ्रीज', 'ಖಾತೆ ನಿರ್ಬಂಧ', 'ಫ್ರೀಜ್'],
    answer: {
      en: 'Banks freeze accounts in writing, not through a threatening phone call. Visit your branch or call the official bank helpline to check.',
      hi: 'बैंक खाता लिखित सूचना से रोकता है, धमकी भरी कॉल से नहीं। जाँच के लिए शाखा जाएँ या बैंक की आधिकारिक हेल्पलाइन पर कॉल करें।',
      kn: 'ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಲಿಖಿತವಾಗಿ ಸ್ಥಗಿತಗೊಳಿಸುತ್ತದೆ, ಬೆದರಿಕೆ ಕರೆಯಿಂದ ಅಲ್ಲ. ಪರಿಶೀಲಿಸಲು ಶಾಖೆಗೆ ಹೋಗಿ ಅಥವಾ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.',
    },
  },
  {
    id: 'alert-family',
    keywords: ['alert family', 'tell my daughter', 'call my daughter', 'family', 'परिवार', 'बेटी', 'कुटुंब', 'ಮಗಳು'],
    answer: {
      en: 'Open the pause screen and tap “Alert Trusted Family Member”, or call your primary contact from the dashboard. Your family is the best second opinion.',
      hi: 'पॉज़ स्क्रीन खोलकर “परिवार को सतर्क करें” दबाएँ या डैशबोर्ड से अपने मुख्य संपर्क को कॉल करें। परिवार की सलाह सबसे अच्छी होती है।',
      kn: 'ವಿರಾಮ ಪರದೆ ತೆರೆದು “ಕುಟುಂಬಕ್ಕೆ ಎಚ್ಚರಿಕೆ ನೀಡಿ” ಒತ್ತಿ, ಅಥವಾ ಡ್ಯಾಶ್ಬೋರ್ಡ್ನಿಂದ ನಿಮ್ಮ ಪ್ರಧಾನ ಸಂಪರ್ಕಕ್ಕೆ ಕರೆ ಮಾಡಿ. ಕುಟುಂಬದ ಸಲಹೆ ಉತ್ತಮ.',
    },
  },
  {
    id: 'what-is-kavachpause',
    keywords: ['what is kavachpause', 'kavach', 'app', 'कवच', 'ಆ್ಯಪ್', 'ಕವಚ'],
    answer: {
      en: 'KavachPause listens for scam pressure in your language and pauses payments for 15 seconds. Speak the call out loud and it will warn you.',
      hi: 'कवचPause आपकी भाषा में धोखाधड़ी का दबाव सुनता है और भुगतान 15 सेकंड रोकता है। कॉल ज़ोर से बोलिए, ऐप चेतावनी देगा।',
      kn: 'ಕವಚPause ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ವಂಚನೆಯ ಒತ್ತಡ ಕೇಳಿ ಪಾವತಿಯನ್ನು 15 ಸೆಕೆಂಡು ನಿಲ್ಲಿಸುತ್ತದೆ. ಕರೆಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ, ಆ್ಯಪ್ ಎಚ್ಚರಿಕೆ ನೀಡುತ್ತದೆ.',
    },
  },
  {
    id: 'screen-share',
    keywords: ['anydesk', 'screen share', 'teamviewer', 'remote', 'स्क्रीन शेयर', 'ಸ್ಕ್ರೀನ್ ಶೇರ್'],
    answer: {
      en: 'Never install AnyDesk, TeamViewer or any screen-sharing app for a caller. It lets them see your OTPs and operate your phone. Uninstall it if you already did.',
      hi: 'कॉल करने वाले के कहने पर AnyDesk, TeamViewer या कोई स्क्रीन शेयर ऐप न डालें। इससे वे आपके ओटीपी देख सकते हैं और फोन चला सकते हैं। डाल दिया हो तो हटा दें।',
      kn: 'ಕರೆ ಮಾಡಿದವರಿಗೆ AnyDesk, TeamViewer ಅಥವಾ ಸ್ಕ್ರೀನ್ ಶೇರ್ ಆ್ಯಪ್ ಎಂದಿಗೂ ಇನ್ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ. ಅದರಿಂದ OTP ನೋಡಿ ಫೋನ್ ನಡೆಸಬಹುದು. ಈಗಾಗಲೇ ಮಾಡಿದ್ದರೆ ಅನ್ಇನ್ಸ್ಟಾಲ್ ಮಾಡಿ.',
    },
  },
]

const STOP = /[^\p{L}\p{N}\s]/gu

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(STOP, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function findFaqAnswer(text, lang = 'en') {
  const haystack = normalize(text)
  if (!haystack) return null
  let best = null
  let bestScore = 0
  for (const item of FAQ) {
    let score = 0
    for (const keyword of item.keywords) {
      const needle = normalize(keyword)
      if (needle && haystack.includes(needle)) score += needle.includes(' ') ? 3 : 2
    }
    if (score > bestScore) {
      bestScore = score
      best = item
    }
  }
  if (!best || bestScore < 2) return null
  return {
    id: best.id,
    text: best.answer[lang] || best.answer.en,
    source: 'faq',
  }
}

export function faqFallback(lang = 'en') {
  const fallback = {
    en: 'I can help with OTPs, UPI PIN safety, scam calls, blocking numbers and reporting fraud. For urgent fraud, call 1930 now.',
    hi: 'मैं ओटीपी, UPI पिन सुरक्षा, धोखाधड़ी कॉल, नंबर ब्लॉक और शिकायत में मदद कर सकता हूँ। तुरंत धोखाधड़ी हो तो 1930 पर कॉल करें।',
    kn: 'OTP, UPI ಪಿನ್ ಸುರಕ್ಷತೆ, ವಂಚನೆ ಕರೆ, ಸಂಖ್ಯೆ ಬ್ಲಾಕ್ ಮತ್ತು ದೂರು ನೀಡುವಲ್ಲಿ ನಾನು ಸಹಾಯ ಮಾಡಬಹುದು. ತುರ್ತು ವಂಚನೆಗೆ ಈಗಲೇ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
  }
  return fallback[lang] || fallback.en
}
