import { useState, useEffect } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';

export const useTheme = () => {
  const [preference, setPreference] = useState<ThemePreference>('system');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('go_theme_preference') as ThemePreference;
      if (stored) {
        setPreference(stored);
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const applyTheme = (pref: ThemePreference) => {
      const root = document.documentElement;
      if (pref === 'light') {
        root.setAttribute('data-theme', 'light');
      } else if (pref === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      }
    };

    applyTheme(preference);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => {
      if (preference === 'system') {
        applyTheme('system');
      }
    };
    
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [preference]);

  const toggleTheme = (newPref: ThemePreference) => {
    setPreference(newPref);
    try {
      localStorage.setItem('go_theme_preference', newPref);
    } catch (e) {
      // Ignore
    }
  };

  return { preference, toggleTheme };
};