import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Language } from '@/core/models';

export type Theme = 'light' | 'dark' | 'system';
export type DateRangePreset = 'today' | 'yesterday' | 'last7' | 'thisMonth';

interface UiState {
  language: Language;
  theme: Theme;
  dateRange: DateRangePreset;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  setDateRange: (dateRange: DateRangePreset) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      language: 'en',
      theme: 'light',
      dateRange: 'today',
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setDateRange: (dateRange) => set({ dateRange }),
    }),
    {
      // Key is also read by the inline script in index.html to avoid a theme flash.
      name: 'washdesk-ui',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** "light" or "dark" after resolving "system" against the OS preference. */
export function useResolvedTheme(): 'light' | 'dark' {
  const theme = useUiStore((s) => s.theme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(DARK_QUERY).matches);

  useEffect(() => {
    const mq = window.matchMedia(DARK_QUERY);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (theme === 'system') return systemDark ? 'dark' : 'light';
  return theme;
}

/** Keeps the <html> class in sync with the theme. Mount once near the root. */
export function useApplyTheme(): void {
  const resolved = useResolvedTheme();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0B1214' : '#0F766E');
  }, [resolved]);
}
