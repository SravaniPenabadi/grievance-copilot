import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.js";
import te from "./locales/te.js";
import hi from "./locales/hi.js";

const resources = {
  en: { translation: en },
  te: { translation: te },
  hi: { translation: hi },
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