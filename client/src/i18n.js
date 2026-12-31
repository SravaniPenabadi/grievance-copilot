import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.js";
import te from "./locales/te.js";
import hi from "./locales/hi.js";
import enDraft from "./locales/draft.en.js";
import teDraft from "./locales/draft.te.js";
import hiDraft from "./locales/draft.hi.js";

const resources = {
  en: { translation: { ...en, ...enDraft } },
  te: { translation: { ...te, ...teDraft } },
  hi: { translation: { ...hi, ...hiDraft } },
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