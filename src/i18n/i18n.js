import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

// الإنجليزي هو الافتراضي (default) - العربي بس لما المستخدم يختارو بنفسو
const savedLanguage = localStorage.getItem("appLanguage") || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: savedLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React أصلاً بيحمي من XSS، ما في داعي escape إضافي
  },
});

export default i18n;
