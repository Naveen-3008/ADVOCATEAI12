import type { NyayaLanguageCode } from "../lib/types";

export interface LanguageMeta {
  code: NyayaLanguageCode;
  label: string;
  nativeLabel: string;
  bcp47: string;
  isRtl?: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: "EN", label: "English", nativeLabel: "English", bcp47: "en-IN" },
  { code: "TA", label: "Tamil", nativeLabel: "தமிழ்", bcp47: "ta-IN" },
  { code: "HI", label: "Hindi", nativeLabel: "हिन्दी", bcp47: "hi-IN" },
  { code: "TE", label: "Telugu", nativeLabel: "తెలుగు", bcp47: "te-IN" },
  { code: "KN", label: "Kannada", nativeLabel: "ಕನ್ನಡ", bcp47: "kn-IN" },
  { code: "ML", label: "Malayalam", nativeLabel: "മലയാളം", bcp47: "ml-IN" },
  { code: "BN", label: "Bengali", nativeLabel: "বাংলা", bcp47: "bn-IN" },
  { code: "MR", label: "Marathi", nativeLabel: "मराठी", bcp47: "mr-IN" },
  { code: "GU", label: "Gujarati", nativeLabel: "ગુજરાતી", bcp47: "gu-IN" },
  { code: "PA", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", bcp47: "pa-IN" },
  { code: "OR", label: "Odia", nativeLabel: "ଓଡ଼ିଆ", bcp47: "or-IN" },
  { code: "UR", label: "Urdu", nativeLabel: "اردو", bcp47: "ur-IN", isRtl: true },
  { code: "TA_EN", label: "Tanglish", nativeLabel: "தமிழ் + Eng", bcp47: "ta-IN" }
];

export const INDIAN_STATES = [
  "Tamil Nadu",
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi (NCT)",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

export interface LocalizedStrings {
  navHome: string;
  navAsk: string;
  navMatters: string;
  navHelp: string;
  navProfile: string;
  greetingPrefix: string;
  homeHeadline: string;
  homeInputPlaceholder: string;
  askNyayaButton: string;
  chatPlaceholder: string;
  quickAnswer: string;
  legalResearch: string;
}

const EN_STRINGS: LocalizedStrings = {
  navHome: "Home",
  navAsk: "Ask NYAYA",
  navMatters: "My Matters",
  navHelp: "Legal Help",
  navProfile: "Profile",
  greetingPrefix: "Hello",
  homeHeadline: "How can I help you today?",
  homeInputPlaceholder: "Tell me your legal problem in your own words...",
  askNyayaButton: "Ask NYAYA",
  chatPlaceholder: "Ask follow-up or describe problem...",
  quickAnswer: "Quick Answer",
  legalResearch: "Legal Research"
};

const MAP: Partial<Record<NyayaLanguageCode, LocalizedStrings>> = {
  EN: EN_STRINGS,
  TA: {
    navHome: "முகப்பு",
    navAsk: "கேளுங்கள்",
    navMatters: "வழக்குகள்",
    navHelp: "சட்ட உதவி",
    navProfile: "சுயவிவரம்",
    greetingPrefix: "வணக்கம்",
    homeHeadline: "இன்று உங்களுக்கு எவ்வாறு உதவட்டும்?",
    homeInputPlaceholder: "உங்கள் சட்டப் பிரச்சினையை எளிய தமிழில் எழுதுங்கள்...",
    askNyayaButton: "கேளுங்கள்",
    chatPlaceholder: "தொடர் கேள்வி அல்லது பிரச்சினையை எழுதுங்கள்...",
    quickAnswer: "விரைவு பதில்",
    legalResearch: "சட்ட ஆய்வு"
  },
  TA_EN: {
    navHome: "Home",
    navAsk: "Ask NYAYA",
    navMatters: "Matters",
    navHelp: "Legal Help",
    navProfile: "Profile",
    greetingPrefix: "Vanakkam",
    homeHeadline: "Inniku enna help venum?",
    homeInputPlaceholder: "Unga legal problem-a simple words-la sollunga...",
    askNyayaButton: "Ask NYAYA",
    chatPlaceholder: "Follow-up kelvi illa problem type pannunga...",
    quickAnswer: "Quick Answer",
    legalResearch: "Legal Research"
  },
  HI: {
    navHome: "होम",
    navAsk: "पूछें",
    navMatters: "मामले",
    navHelp: "कानूनी मदद",
    navProfile: "प्रोफ़ाइल",
    greetingPrefix: "नमस्ते",
    homeHeadline: "आज मैं आपकी क्या मदद कर सकता हूँ?",
    homeInputPlaceholder: "अपनी कानूनी समस्या सरल शब्दों में लिखें...",
    askNyayaButton: "पूछें",
    chatPlaceholder: "आगे का सवाल या समस्या लिखें...",
    quickAnswer: "त्वरित उत्तर",
    legalResearch: "कानूनी शोध"
  },
  TE: {
    navHome: "హోమ్",
    navAsk: "అడగండి",
    navMatters: "కేసులు",
    navHelp: "సహాయం",
    navProfile: "ప్రొఫైల్",
    greetingPrefix: "నమస్కారం",
    homeHeadline: "ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
    homeInputPlaceholder: "మీ చట్టపరమైన సమస్యను సరళంగా రాయండి...",
    askNyayaButton: "అడగండి",
    chatPlaceholder: "తదుపరి ప్రశ్న రాయండి...",
    quickAnswer: "త్వరిత సమాధానం",
    legalResearch: "చట్టపరమైన పరిశోధన"
  },
  KN: {
    navHome: "ಮುಖಪುಟ",
    navAsk: "ಕೇಳಿ",
    navMatters: "ಪ್ರಕರಣಗಳು",
    navHelp: "ಸಹಾಯ",
    navProfile: "ಪ್ರೊಫೈಲ್",
    greetingPrefix: "ನಮಸ್ಕಾರ",
    homeHeadline: "ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    homeInputPlaceholder: "ನಿಮ್ಮ ಕಾನೂನು ಸಮಸ್ಯೆಯನ್ನು ಸರಳವಾಗಿ ಬರೆಯಿರಿ...",
    askNyayaButton: "ಕೇಳಿ",
    chatPlaceholder: "ಮುಂದಿನ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ...",
    quickAnswer: "ತ್ವರಿತ ಉತ್ತರ",
    legalResearch: "ಕಾನೂನು ಸಂಶೋಧನೆ"
  },
  ML: {
    navHome: "ഹോം",
    navAsk: "ചോദിക്കുക",
    navMatters: "കേസുകൾ",
    navHelp: "സഹായം",
    navProfile: "പ്രൊഫൈൽ",
    greetingPrefix: "നമസ്കാരം",
    homeHeadline: "ഇന്ന് എങ്ങനെ സഹായിക്കാം?",
    homeInputPlaceholder: "നിങ്ങളുടെ നിയമപ്രശ്നം ലളിതമായി എഴുതുക...",
    askNyayaButton: "ചോദിക്കുക",
    chatPlaceholder: "തുടർചോദ്യം എഴുതുക...",
    quickAnswer: "വേഗത്തിലുള്ള ഉത്തരം",
    legalResearch: "നിയമ ഗവേഷണം"
  },
  BN: {
    navHome: "হোম",
    navAsk: "জিজ্ঞাসা",
    navMatters: "মামলা",
    navHelp: "সহায়তা",
    navProfile: "প্রোফাইল",
    greetingPrefix: "নমস্কার",
    homeHeadline: "আজ আপনাকে কীভাবে সাহায্য করতে পারি?",
    homeInputPlaceholder: "আপনার আইনি সমস্যা সহজ ভাষায় লিখুন...",
    askNyayaButton: "জিজ্ঞাসা করুন",
    chatPlaceholder: "পরবর্তী প্রশ্ন লিখুন...",
    quickAnswer: "দ্রুত উত্তর",
    legalResearch: "আইনি গবেষণা"
  },
  MR: {
    navHome: "होम",
    navAsk: "विचारा",
    navMatters: "प्रकरणे",
    navHelp: "मदत",
    navProfile: "प्रोफाइल",
    greetingPrefix: "नमस्कार",
    homeHeadline: "आज मी तुम्हाला कशी मदत करू शकतो?",
    homeInputPlaceholder: "तुमची कायदेशीर समस्या सोप्या शब्दांत लिहा...",
    askNyayaButton: "विचारा",
    chatPlaceholder: "पुढील प्रश्न लिहा...",
    quickAnswer: "झटपट उत्तर",
    legalResearch: "कायदेशीर संशोधन"
  },
  GU: {
    navHome: "હોમ",
    navAsk: "પૂછો",
    navMatters: "કેસો",
    navHelp: "મદદ",
    navProfile: "પ્રોફાઇલ",
    greetingPrefix: "નમસ્તે",
    homeHeadline: "આજે હું તમને કેવી રીતે મદદ કરી શકું?",
    homeInputPlaceholder: "તમારી કાનૂની સમસ્યા સરળ શબ્દોમાં લખો...",
    askNyayaButton: "પૂછો",
    chatPlaceholder: "આગળનો પ્રશ્ન લખો...",
    quickAnswer: "ઝડપી જવાબ",
    legalResearch: "કાનૂની સંશોધન"
  },
  PA: {
    navHome: "ਹੋਮ",
    navAsk: "ਪੁੱਛੋ",
    navMatters: "ਮਾਮਲੇ",
    navHelp: "ਮਦਦ",
    navProfile: "ਪ੍ਰੋਫ਼ਾਈਲ",
    greetingPrefix: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ",
    homeHeadline: "ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰਾਂ?",
    homeInputPlaceholder: "ਆਪਣੀ ਕਾਨੂੰਨੀ ਸਮੱਸਿਆ ਆਸਾਨ ਸ਼ਬਦਾਂ ਵਿੱਚ ਲਿਖੋ...",
    askNyayaButton: "ਪੁੱਛੋ",
    chatPlaceholder: "ਅਗਲਾ ਸਵਾਲ ਲਿਖੋ...",
    quickAnswer: "ਤੇਜ਼ ਜਵਾਬ",
    legalResearch: "ਕਾਨੂੰਨੀ ਖੋਜ"
  },
  OR: {
    navHome: "ହୋମ୍",
    navAsk: "ପଚାରନ୍ତୁ",
    navMatters: "ମାମଲା",
    navHelp: "ସହାୟତା",
    navProfile: "ପ୍ରୋଫାଇଲ୍",
    greetingPrefix: "ନମସ୍କାର",
    homeHeadline: "ଆଜି ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?",
    homeInputPlaceholder: "ଆପଣଙ୍କ ଆଇନଗତ ସମସ୍ୟା ସହଜ ଭାଷାରେ ଲେଖନ୍ତୁ...",
    askNyayaButton: "ପଚାରନ୍ତୁ",
    chatPlaceholder: "ପରବର୍ତ୍ତୀ ପ୍ରଶ୍ନ ଲେଖନ୍ତୁ...",
    quickAnswer: "ଶୀଘ୍ର ଉତ୍ତର",
    legalResearch: "ଆଇନଗତ ଗବେଷଣା"
  },
  UR: {
    navHome: "ہوم",
    navAsk: "پوچھیں",
    navMatters: "معاملات",
    navHelp: "قانونی مدد",
    navProfile: "پروفائل",
    greetingPrefix: "آداب",
    homeHeadline: "آج میں آپ کی کیا مدد کر سکتا ہوں؟",
    homeInputPlaceholder: "اپنا قانونی مسئلہ آسان الفاظ میں لکھیں...",
    askNyayaButton: "پوچھیں",
    chatPlaceholder: "اگلا سوال لکھیں...",
    quickAnswer: "فوری جواب",
    legalResearch: "قانونی تحقیق"
  }
};

export function getStrings(code: NyayaLanguageCode): LocalizedStrings {
  return MAP[code] || EN_STRINGS;
}
