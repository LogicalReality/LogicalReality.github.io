import { useState, useEffect, useCallback } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const LOCALE_STORAGE_KEY = 'lr_locale';

function getInitialLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // localStorage no disponible
  }

  if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
    return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es';
  }

  return 'es';
}

/**
 * Custom Hook para gestionar el idioma activo (ES / EN) y sincronizarlo con document.
 */
export function useLocale() {
  const [locale, setLocaleState] = useState(getInitialLocale);

  const setLocale = useCallback((nextLocale) => {
    const normalized = nextLocale === 'en' ? 'en' : 'es';
    setLocaleState(normalized);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, normalized);
    } catch {
      // silencio intencional
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next = prev === 'es' ? 'en' : 'es';
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // silencio intencional
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = TRANSLATIONS[locale].metaTitle;
  }, [locale]);

  return {
    locale,
    setLocale,
    toggleLocale,
    t: TRANSLATIONS[locale],
  };
}
