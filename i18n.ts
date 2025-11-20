
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { resources } from './locales';

// Detect language from localStorage or browser settings
const savedLanguage = localStorage.getItem('v3r-lang');

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage || 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    },
    detection: {
        order: ['localStorage', 'navigator'],
        caches: ['localStorage'],
        lookupLocalStorage: 'v3r-lang'
    }
  });

export default i18n;
