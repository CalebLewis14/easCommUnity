import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../i18n/locale/en/translation.json";
import hi from "../i18n/locale/hi/translation.json";
import fr from "../i18n/locale/fr/translation.json";

void i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: "v3",
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      fr: { translation: fr },
    },
    lng: "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });

export default i18n;
