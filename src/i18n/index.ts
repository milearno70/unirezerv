import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import az from './locales/az.json'
import ru from './locales/ru.json'

export const LANG_KEY = 'unirezerv_lang_v1'
export const LANGUAGES = ['az', 'en', 'ru'] as const
export type Lang = (typeof LANGUAGES)[number]

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved && (LANGUAGES as readonly string[]).includes(saved)) return saved as Lang
  } catch {
    /* localStorage əlçatmazdırsa, susmaya görə dil */
  }
  return 'az' // əsas dil Azərbaycan dilidir
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    az: { translation: az },
    ru: { translation: ru },
  },
  lng: getInitialLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React özü qoruyur
})

// <html lang="..."> həmişə cari dilə uyğun olsun.
// Vacibdir: CSS "uppercase" Azərbaycan dilində i → İ yazması üçün lang="az" tələb edir.
function syncHtmlLang(lng: string) {
  document.documentElement.lang = lng
}
syncHtmlLang(i18n.language)
i18n.on('languageChanged', (lng) => {
  syncHtmlLang(lng)
  try {
    localStorage.setItem(LANG_KEY, lng)
  } catch {
    /* ignore */
  }
})

export default i18n
