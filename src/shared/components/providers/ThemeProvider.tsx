'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ConfigProvider, theme } from 'antd';

export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'queueos_theme';
const THEME_EVENT = 'queueos-theme-change';

interface ThemeContextValue {
  preference: ThemePreference;
  isDark: boolean;
  setPreference: (next: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'system',
  isDark: false,
  setPreference: () => {},
});

export const useTheme = () => useContext(ThemeContext);

const getServerSnapshot = (): ThemePreference => 'system';

const getSnapshot = (): ThemePreference => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  }
  catch
  {
    return 'system';
  }
  return 'system';
};

const getSystemDarkSnapshot = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const getSystemDarkServerSnapshot = (): boolean => false;

const subscribe = (callback: () => void): (() => void) => {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
  window.addEventListener('storage', callback);
  window.addEventListener(THEME_EVENT, callback);
  mq?.addEventListener?.('change', callback);

  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(THEME_EVENT, callback);
    mq?.removeEventListener?.('change', callback);
  };
};

const applyHtmlClass = (isDark: boolean): void => {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.classList.toggle('dark', isDark);
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const preference = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const systemDark = useSyncExternalStore(
    subscribe,
    getSystemDarkSnapshot,
    getSystemDarkServerSnapshot,
  );

  const isDark =
    preference === 'dark' || (preference === 'system' && systemDark);

  useEffect(() => {
    applyHtmlClass(isDark);
  }, [isDark]);

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
    catch
    {
      // ignore storage errors
    }
    const nextDark =
      next === 'dark' || (next === 'system' && getSystemDarkSnapshot());
    applyHtmlClass(nextDark);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ preference, isDark, setPreference }}>
      <ConfigProvider
        theme={{
          algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};
