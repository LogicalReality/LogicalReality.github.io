import { useState, useEffect, useCallback } from 'react';
import { THEMES, DEFAULT_THEME_ID } from '../config';

const THEME_STORAGE_KEY = 'lr_theme';

function getInitialThemeId() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && Object.hasOwn(THEMES, saved)) {
      return saved;
    }
  } catch {
    // localStorage no disponible
  }
  return DEFAULT_THEME_ID;
}

/**
 * Custom Hook para gestionar la paleta de acento y aplicarla en :root.
 */
export function useTheme() {
  const [themeId, setThemeIdState] = useState(getInitialThemeId);
  const theme = THEMES[themeId] ?? THEMES[DEFAULT_THEME_ID];

  const setThemeId = useCallback((nextId) => {
    if (!Object.hasOwn(THEMES, nextId)) return;
    setThemeIdState(nextId);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextId);
    } catch {
      // silencio intencional
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', theme.hex);
    root.style.setProperty('--accent-rgb', theme.rgb);
  }, [theme]);

  return {
    themeId,
    theme,
    themes: Object.values(THEMES),
    setThemeId,
  };
}
