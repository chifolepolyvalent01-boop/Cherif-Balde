import { ArrowRight, Download, Languages, Mail, Moon, Share2, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { PortraitFrame } from './PortraitFrame.tsx';

export function HeroSection() {
  const { portfolio, lang, setLang, t, theme, toggleTheme, navigate } = usePortfolio();
  const [downloading, setDownloading] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const title = lang === 'fr' ? portfolio.profile.titleFr : portfolio.profile.titleEn;
  const tagline = lang === 'fr' ? portfolio.profile.taglineFr : portfolio.profile.taglineEn;
  const shortBio = lang === 'fr' ? portfolio.profile.shortBioFr : portfolio.profile.shortBioEn;
  const availability =
    lang === 'fr' ? portfolio.profile.availabilityFr : portfolio.profile.availabilityEn;

  const handleDownloadCv = async () => {
    setDownloading(true);
    try {
      const response = await fetch('/api/cv/download');
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Cherif-Balde-CV.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CV download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    const shareData = {
      title: `${portfolio.profile.name} — ${title}`,
      text: tagline,
      url: shareUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share unsupported in iframe -> fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setCopiedShare(false);
    }
  };

  return (
    <section
      id="accueil"
      className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800/80 editorial-grid-bg"
    >
      {/* Subtle architectural radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-[#C8A45D]/10 blur-3xl dark:bg-[#C8A45D]/12"
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-12 md:pb-24 md:pt-20">
        {/* Discreet Utility Bar (Theme, Language, Share) - kept out of Top Bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200/70 dark:border-zinc-800/70 pb-4 text-xs text-zinc-600 dark:text-zinc-400">
          <p className="font-medium tracking-wide text-zinc-700 dark:text-zinc-300">
            {portfolio.contact.location}
            <span aria-hidden="true" className="mx-2 text-[#C8A45D]">
              ·
            </span>
            <span>{availability}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#131317]/80 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#C8A45D]" />
                  <span>Clair</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#9E7B36]" />
                  <span>Sombre</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              aria-label="Changer de langue"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#131317]/80 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Languages className="h-3.5 w-3.5 text-[#C8A45D]" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#131317]/80 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Share2 className="h-3.5 w-3.5 text-[#C8A45D]" />
              <span>{copiedShare ? t.hero.linkCopied : t.hero.sharePortfolio}</span>
            </button>
          </div>
        </div>

        {/* Split-Screen Editorial Hero */}
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="mb-4 text-sm font-semibold tracking-wide text-[#9E7B36] dark:text-[#C8A45D]">
              {title}
            </p>

            <h1 className="font-display text-5xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-6xl lg:text-7xl leading-[1.04] [text-wrap:balance]">
              {portfolio.profile.name}
            </h1>

            <blockquote className="mt-6 font-display text-2xl italic leading-snug text-zinc-800 dark:text-zinc-200 sm:text-[1.75rem] max-w-2xl">
              {tagline}
            </blockquote>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {shortBio}
            </p>

            {/* 3 Action Buttons explicitly requested */}
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('#parcours')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-5 py-3 text-sm font-semibold text-[#0B0B0D] transition-colors duration-150 hover:bg-[#b8934b] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D]"
              >
                <span>{t.hero.discoverBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('#contact')}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#131317] px-5 py-3 text-sm font-semibold text-[#0B0B0D] dark:text-white transition-colors duration-150 hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D]"
              >
                <Mail className="h-4 w-4 text-[#C8A45D]" />
                <span>{t.hero.contactBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCv}
                disabled={downloading}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 transition-colors duration-150 hover:border-[#C8A45D] hover:text-[#0B0B0D] dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Download className="h-4 w-4 text-[#C8A45D]" />
                <span>{downloading ? t.hero.downloadingCv : t.hero.downloadCvBtn}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <PortraitFrame
              photoId={portfolio.profile.heroPhotoId}
              alt={`${portfolio.profile.name} — ${title}`}
              aspectClass="aspect-[4/5] lg:h-full lg:min-h-[460px]"
            />
          </motion.div>
        </div>

        {/* Full-Width 4-Column Identity Strip below Hero Split */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-zinc-200 dark:border-zinc-800/80 pt-8 md:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Localisation</p>
            <p className="mt-1 text-sm font-semibold text-[#0B0B0D] dark:text-white">
              {portfolio.contact.location}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Parcours</p>
            <p className="mt-1 text-sm font-semibold text-[#0B0B0D] dark:text-white">
              Sénégal · Maroc
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Spécialité</p>
            <p className="mt-1 text-sm font-semibold text-[#0B0B0D] dark:text-white">
              Web &amp; Multimédia
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Domaine officiel</p>
            <a
              href={portfolio.contact.website}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-sm font-semibold text-[#9E7B36] dark:text-[#C8A45D] hover:underline"
            >
              {portfolio.contact.website.replace('https://', '')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  const { portfolio, lang, t } = usePortfolio();
  const paragraphs =
    lang === 'fr' ? portfolio.profile.aboutParagraphsFr : portfolio.profile.aboutParagraphsEn;

  return (
    <section
      id="a-propos"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <PortraitFrame
              photoId={portfolio.profile.aboutPhotoId || portfolio.profile.heroPhotoId}
              alt={`${portfolio.profile.name} — À propos`}
              aspectClass="aspect-[4/5] lg:h-full lg:min-h-[420px]"
            />
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
              {t.sections.aboutKicker}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
              {t.sections.aboutTitle}
            </h2>

            <div className="mt-8 space-y-5 text-[15px] leading-[1.75] text-zinc-700 dark:text-zinc-300">
              {paragraphs.map((p, index) => (
                <p key={index}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
