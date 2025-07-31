
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en.json";
import id from "../locales/id.json";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      id: { translation: id },
    },
    lng: "id", // Default language
    fallbackLng: "id",
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false, // Set to false if you don't use Suspense
    },
  });

export default i18n;
