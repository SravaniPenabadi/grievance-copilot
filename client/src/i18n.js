import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      brand: "Grievance Copilot",
      loading: "Loading…",
      submitting: "Please wait…",
      disclaimer: "Legal information and drafts only, not legal advice.",
      comingSoon: "This page is coming soon.",
      backToDashboard: "Back to dashboard",
      nav: { logout: "Log out" },
      auth: {
        loginTitle: "Log in to your account",
        registerTitle: "Create your account",
        login: "Log in",
        register: "Register",
        name: "Name",
        email: "Email",
        password: "Password",
        passwordHint: "At least 8 characters, with a letter and a number",
        noAccount: "New here?",
        haveAccount: "Already have an account?",
      },
      dashboard: {
        title: "My cases",
        newCase: "New case",
        all: "All",
        empty: "No cases yet",
        emptyHint: "Describe a problem and we'll find the right authority and draft your complaint.",
        suggested: "Suggested authority",
        previous: "Previous",
        next: "Next",
        pageOf: "Page {{page}} of {{pages}}",
      },
      status: {
        draft: "Draft",
        filed: "Filed",
        escalated: "Escalated",
        resolved: "Resolved",
      },
      categories: {
        ecommerce: "E-commerce",
        banking: "Banking",
        insurance: "Insurance",
        telecom: "Telecom",
        travel: "Travel",
        real_estate: "Real estate",
        healthcare: "Healthcare",
        utilities: "Utilities",
        government_service: "Government service",
        other: "Other",
      },
    },
  },
  te: {
    translation: {
      brand: "Grievance Copilot",
      loading: "లోడ్ అవుతోంది…",
      submitting: "దయచేసి వేచి ఉండండి…",
      disclaimer: "ఇది న్యాయ సమాచారం మరియు డ్రాఫ్ట్‌లు మాత్రమే, న్యాయ సలహా కాదు.",
      comingSoon: "ఈ పేజీ త్వరలో వస్తుంది.",
      backToDashboard: "డాష్‌బోర్డ్‌కు తిరిగి వెళ్లండి",
      nav: { logout: "లాగ్ అవుట్" },
      auth: {
        loginTitle: "మీ ఖాతాలోకి లాగిన్ అవ్వండి",
        registerTitle: "మీ ఖాతాను సృష్టించండి",
        login: "లాగిన్",
        register: "నమోదు చేసుకోండి",
        name: "పేరు",
        email: "ఇమెయిల్",
        password: "పాస్‌వర్డ్",
        passwordHint: "కనీసం 8 అక్షరాలు, ఒక అక్షరం మరియు ఒక సంఖ్య ఉండాలి",
        noAccount: "కొత్తవారా?",
        haveAccount: "ఇప్పటికే ఖాతా ఉందా?",
      },
      dashboard: {
        title: "నా కేసులు",
        newCase: "కొత్త కేసు",
        all: "అన్నీ",
        empty: "ఇంకా కేసులు లేవు",
        emptyHint: "సమస్యను వివరించండి, సరైన అధికారిని గుర్తించి మీ ఫిర్యాదును డ్రాఫ్ట్ చేస్తాము.",
        suggested: "సూచించిన అధికారి",
        previous: "మునుపటి",
        next: "తదుపరి",
        pageOf: "{{pages}} లో {{page}}వ పేజీ",
      },
      status: {
        draft: "డ్రాఫ్ట్",
        filed: "దాఖలు చేశారు",
        escalated: "తదుపరి స్థాయికి",
        resolved: "పరిష్కరించబడింది",
      },
      categories: {
        ecommerce: "ఈ-కామర్స్",
        banking: "బ్యాంకింగ్",
        insurance: "బీమా",
        telecom: "టెలికాం",
        travel: "ప్రయాణం",
        real_estate: "రియల్ ఎస్టేట్",
        healthcare: "ఆరోగ్య సేవలు",
        utilities: "యుటిలిటీలు",
        government_service: "ప్రభుత్వ సేవ",
        other: "ఇతర",
      },
    },
  },
  hi: {
    translation: {
      brand: "Grievance Copilot",
      loading: "लोड हो रहा है…",
      submitting: "कृपया प्रतीक्षा करें…",
      disclaimer: "यह केवल कानूनी जानकारी और ड्राफ्ट है, कानूनी सलाह नहीं।",
      comingSoon: "यह पेज जल्द आ रहा है।",
      backToDashboard: "डैशबोर्ड पर वापस जाएँ",
      nav: { logout: "लॉग आउट" },
      auth: {
        loginTitle: "अपने खाते में लॉग इन करें",
        registerTitle: "अपना खाता बनाएँ",
        login: "लॉग इन",
        register: "रजिस्टर करें",
        name: "नाम",
        email: "ईमेल",
        password: "पासवर्ड",
        passwordHint: "कम से कम 8 अक्षर, जिनमें एक अक्षर और एक अंक हो",
        noAccount: "नए हैं?",
        haveAccount: "पहले से खाता है?",
      },
      dashboard: {
        title: "मेरे केस",
        newCase: "नया केस",
        all: "सभी",
        empty: "अभी तक कोई केस नहीं",
        emptyHint: "समस्या बताइए, हम सही प्राधिकरण ढूँढकर आपकी शिकायत का ड्राफ्ट तैयार करेंगे।",
        suggested: "सुझाया गया प्राधिकरण",
        previous: "पिछला",
        next: "अगला",
        pageOf: "पेज {{page}} / {{pages}}",
      },
      status: {
        draft: "ड्राफ्ट",
        filed: "दर्ज किया गया",
        escalated: "आगे बढ़ाया गया",
        resolved: "सुलझ गया",
      },
      categories: {
        ecommerce: "ई-कॉमर्स",
        banking: "बैंकिंग",
        insurance: "बीमा",
        telecom: "टेलीकॉम",
        travel: "यात्रा",
        real_estate: "रियल एस्टेट",
        healthcare: "स्वास्थ्य सेवा",
        utilities: "उपयोगिताएँ",
        government_service: "सरकारी सेवा",
        other: "अन्य",
      },
    },
  },
};

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved && saved in resources) return saved;
  } catch {
    // storage unavailable, fall through
  }
  return "en";
}

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;