import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function Navbar() {
  const { portfolio, t, navigate, currentPath } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: t.nav.about, path: '/a-propos', anchor: '#a-propos' },
    { label: t.nav.education, path: '/parcours', anchor: '#parcours' },
    { label: t.nav.projects, path: '/projets', anchor: '#projets' },
    { label: t.nav.gallery, path: '/galerie', anchor: '#galerie' },
    { label: t.nav.contact, path: '/contact', anchor: '#contact' },
  ];

  const handleLinkClick = (path: string, anchor: string) => {
    setMobileOpen(false);
    if (currentPath === '/') {
      navigate(anchor);
    } else {
      navigate(path);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-[#FAFAFA]/90 dark:bg-[#0B0B0D]/90 backdrop-blur-md">
      {/* Strict 3-Zone Top Bar Contract */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            navigate('/');
          }}
          className="font-display text-xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] rounded-sm"
        >
          {portfolio.profile.name}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-300"
        >
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path, item.anchor);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] ${
                  isActive
                    ? 'border-[#C8A45D] text-[#0B0B0D] dark:text-white'
                    : 'border-transparent hover:border-[#C8A45D]/60 hover:text-[#0B0B0D] dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/contact', '#contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#C8A45D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors duration-150 hover:bg-[#b8934b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0B0D]"
          >
            {t.nav.contactCta}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-[#C8A45D] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-6 py-4">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                navigate('/');
              }}
              className="py-2 text-zinc-700 dark:text-zinc-200 hover:text-[#C8A45D]"
            >
              {t.nav.home}
            </a>
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path, item.anchor);
                }}
                className="py-2 text-zinc-700 dark:text-zinc-200 hover:text-[#C8A45D]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/admin');
              }}
              className="mt-2 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-left text-xs font-medium text-zinc-600 dark:text-zinc-300"
            >
              Administration
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
