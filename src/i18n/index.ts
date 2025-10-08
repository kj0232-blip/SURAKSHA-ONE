import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enTranslation from './locales/en.json';
import hiTranslation from './locales/hi.json';
import esTranslation from './locales/es.json';
import frTranslation from './locales/fr.json';

const resources = {
    en: {
        translation: enTranslation
    },
    hi: {
        translation: hiTranslation
    },
    es: {
        translation: esTranslation
    },
    fr: {
        translation: frTranslation
    }
};

i18n
    .use(LanguageDetector) // Automatically detect user language
    .use(initReactI18next) // Passes i18n down to react-i18next
    .init({
        resources,
        fallbackLng: 'en', // Default language if detection fails
        debug: false,

        interpolation: {
            escapeValue: false // React already does escaping
        },

        // Language detector options
        detection: {
            // Order of language detection methods
            order: ['localStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],

            // Keys to look for in localStorage
            lookupLocalStorage: 'i18nextLng',

            // Cache user language
            caches: ['localStorage'],
        },

        // React specific options
        react: {
            useSuspense: false
        }
    });

export default i18n;