import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ur from './locales/ur.json';

const storedLanguage = (() => {
  try {
    return localStorage.getItem('hs_language');
  } catch (error) {
    console.warn('Unable to read the saved language preference:', error);
    return null;
  }
})();
const initialLanguage = storedLanguage === 'ur' ? 'ur' : 'en';

void i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ur: { translation: ur },
    },
    lng: initialLanguage,
    fallbackLng: 'en',
    supportedLngs: ['en', 'ur'],
    interpolation: { escapeValue: false },
    returnNull: false,
    react: { useSuspense: false },
  });

document.documentElement.lang = initialLanguage;
document.documentElement.dir = initialLanguage === 'ur' ? 'rtl' : 'ltr';

i18n.on('languageChanged', (language) => {
  const normalizedLanguage = language.startsWith('ur') ? 'ur' : 'en';
  document.documentElement.lang = normalizedLanguage;
  document.documentElement.dir = normalizedLanguage === 'ur' ? 'rtl' : 'ltr';
  try {
    localStorage.setItem('hs_language', normalizedLanguage);
  } catch (error) {
    console.warn('Unable to save the language preference:', error);
  }
});

export default i18n;
