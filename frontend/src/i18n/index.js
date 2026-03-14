import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import hi from "./hi.json";
import te from "./te.json";
import ta from "./ta.json";
import bn from "./bn.json";
import mr from "./mr.json";

const storedLang = localStorage.getItem("mmu_lang") || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    te: { translation: te },
    ta: { translation: ta },
    bn: { translation: bn },
    mr: { translation: mr }
  },
  lng: storedLang,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false
  }
});

export default i18n;
