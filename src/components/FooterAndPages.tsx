import { ArrowUp, Lock, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function Footer() {
  const { portfolio, t, theme, toggleTheme, lang, setLang, navigate } = usePortfolio();
  const gaMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
  const [analyticsConsent, setAnalyticsConsent] = useState<boolean>(false);

  useEffect(() => {
    if (!gaMeasurementId || !analyticsConsent) return;
    if (document.getElementById('ga-gtag-script')) return;

    const script = document.createElement('script');
    script.id = 'ga-gtag-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
    document.head.appendChild(script);

    const inline = document.createElement('script');
    inline.textContent = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gaMeasurementId.replace(/'/g, '')}', { anonymize_ip: true });
    `;
    document.head.appendChild(inline);
  }, [gaMeasurementId, analyticsConsent]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0D] py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="font-display text-2xl font-semibold text-[#0B0B0D] dark:text-white">
              {portfolio.profile.name}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {portfolio.profile.titleFr} · {portfolio.contact.location}
            </p>
          </div>

          <nav
            aria-label="Liens de pied de page"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="/a-propos"
              onClick={(e) => {
                e.preventDefault();
                navigate('#a-propos');
              }}
              className="hover:text-[#C8A45D]"
            >
              À propos
            </a>
            <a
              href="/parcours"
              onClick={(e) => {
                e.preventDefault();
                navigate('#parcours');
              }}
              className="hover:text-[#C8A45D]"
            >
              Parcours
            </a>
            <a
              href="/competences"
              onClick={(e) => {
                e.preventDefault();
                navigate('#competences');
              }}
              className="hover:text-[#C8A45D]"
            >
              Compétences
            </a>
            <a
              href="/projets"
              onClick={(e) => {
                e.preventDefault();
                navigate('#projets');
              }}
              className="hover:text-[#C8A45D]"
            >
              Projets
            </a>
            <a
              href="/experiences"
              onClick={(e) => {
                e.preventDefault();
                navigate('#experiences');
              }}
              className="hover:text-[#C8A45D]"
            >
              Expériences
            </a>
            <a
              href="/galerie"
              onClick={(e) => {
                e.preventDefault();
                navigate('#galerie');
              }}
              className="hover:text-[#C8A45D]"
            >
              Galerie
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('#contact');
              }}
              className="hover:text-[#C8A45D]"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'Clair' : 'Sombre'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
            >
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label={t.footer.backToTop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#C8A45D]" />
              <span>{t.footer.backToTop}</span>
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800 pt-6 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {portfolio.profile.name}. {t.footer.rights}
          </p>

          <div className="flex flex-wrap items-center gap-5">
            {gaMeasurementId && (
              <button
                type="button"
                onClick={() => setAnalyticsConsent((prev) => !prev)}
                className="underline hover:text-[#C8A45D] cursor-pointer"
              >
                {analyticsConsent
                  ? 'Mesure d’audience anonymisée activée'
                  : 'Activer la mesure d’audience (anonyme)'}
              </button>
            )}

            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-[#C8A45D]"
            >
              <Lock className="h-3 w-3" />
              <span>{t.footer.adminAccess}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function NotFoundPage() {
  const { navigate } = usePortfolio();

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <p className="font-mono-tabular text-sm font-semibold tracking-widest text-[#C8A45D]">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-[#0B0B0D] dark:text-white sm:text-5xl">
        Page introuvable
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        La page que vous recherchez n’existe pas ou a été déplacée. Vous pouvez revenir à
        l’accueil pour parcourir le portfolio de Cherif Balde.
      </p>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mt-8 rounded-lg bg-[#C8A45D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b] cursor-pointer"
      >
        Retour à l’accueil
      </button>
    </main>
  );
}
