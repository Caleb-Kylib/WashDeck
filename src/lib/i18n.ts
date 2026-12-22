import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '@/locales/en.json';
import sw from '@/locales/sw.json';
import { useUiStore } from '@/lib/stores/ui';
import type { Language } from '@/core/models';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'sw', label: 'Kiswahili' },
];

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, sw: { translation: sw } },
  lng: useUiStore.getState().language,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes.
});

document.documentElement.lang = i18n.language;

// Keep i18next and <html lang> in sync with the persisted UI store.
useUiStore.subscribe((state, prev) => {
  if (state.language !== prev.language) {
    void i18n.changeLanguage(state.language);
    document.documentElement.lang = state.language;
  }
});

export default i18n;
