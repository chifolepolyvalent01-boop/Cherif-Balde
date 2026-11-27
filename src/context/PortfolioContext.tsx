import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio.ts';
import { UI_TRANSLATIONS } from '../i18n/translations.ts';
import { LanguageCode, PortfolioData } from '../types/portfolio.ts';

type ThemeMode = 'dark' | 'light';

interface PortfolioContextValue {
  portfolio: PortfolioData;
  setPortfolio: React.Dispatch<React.SetStateAction<PortfolioData>>;
  loading: boolean;
  refreshPortfolio: () => Promise<void>;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (typeof UI_TRANSLATIONS)['fr'];
  theme: ThemeMode;
  toggleTheme: () => void;
  currentPath: string;
  navigate: (to: string) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [lang, setLang] = useState<LanguageCode>('fr');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  // Session token kept strictly in React memory (never persisted in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const refreshPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (res.ok) {
        const data = (await res.json()) as PortfolioData;
        setPortfolio(data);
      }
    } catch (err) {
      console.error('Failed to fetch portfolio data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('#')) {
      const targetId = to.slice(1);
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setCurrentPath(to);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      portfolio,
      setPortfolio,
      loading,
      refreshPortfolio,
      lang,
      setLang,
      t: UI_TRANSLATIONS[lang],
      theme,
      toggleTheme,
      currentPath,
      navigate,
      adminToken,
      setAdminToken,
    }),
    [
      portfolio,
      loading,
      refreshPortfolio,
      lang,
      theme,
      toggleTheme,
      currentPath,
      navigate,
      adminToken,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
