import {
  Activity,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  Film,
  Github,
  Globe,
  Info,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { GalleryCategory, GalleryPhoto } from '../types/portfolio.ts';

function InterestIcon({ name }: { name: string }) {
  const cls = 'h-5 w-5 text-[#C8A45D]';
  switch (name) {
    case 'Cpu':
      return <Cpu className={cls} />;
    case 'Compass':
      return <Compass className={cls} />;
    case 'Activity':
      return <Activity className={cls} />;
    case 'Globe':
      return <Globe className={cls} />;
    case 'BookOpen':
      return <BookOpen className={cls} />;
    case 'Film':
      return <Film className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export function ObjectivesSection() {
  const { portfolio, lang, t } = usePortfolio();
  const title =
    lang === 'fr' ? portfolio.profile.objectivesTitleFr : portfolio.profile.objectivesTitleEn;
  const items = lang === 'fr' ? portfolio.profile.objectivesFr : portfolio.profile.objectivesEn;
  const quote =
    lang === 'fr' ? portfolio.profile.objectivesQuoteFr : portfolio.profile.objectivesQuoteEn;

  return (
    <section
      id="objectifs"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
              {t.sections.objectivesKicker}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
              {title}
            </h2>

            <blockquote className="mt-8 rounded-xl border border-[#C8A45D]/40 bg-[#C8A45D]/5 p-6 font-display text-2xl italic leading-snug text-[#0B0B0D] dark:text-zinc-100">
              {quote}
            </blockquote>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {items.map((obj, index) => (
              <div
                key={index}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#131317] p-5"
              >
                <span className="font-mono-tabular text-xs font-semibold text-[#9E7B36] dark:text-[#C8A45D]">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <p className="mt-2 text-sm font-medium leading-relaxed text-[#0B0B0D] dark:text-zinc-100">
                  {obj}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function InterestsSection() {
  const { portfolio, lang, t } = usePortfolio();
  const interests =
    lang === 'fr' ? portfolio.profile.interestsFr : portfolio.profile.interestsEn;

  return (
    <section
      id="interets"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-[#FAFAFA] dark:bg-[#0E0E12] py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.interestsKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl">
            {t.sections.interestsTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {interests.map((interest) => (
            <div
              key={interest.id}
              className="flex items-center gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C8A45D]/30 bg-[#C8A45D]/10">
                <InterestIcon name={interest.icon} />
              </div>
              <span className="text-sm font-medium text-[#0B0B0D] dark:text-zinc-100">
                {interest.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  portrait: 'Portrait professionnel',
  professional: 'Tenue professionnelle',
  workspace: 'Environnement de travail',
  presentation: 'Présentation',
  events: 'Événements',
  other: 'Autres photographies',
};

export function GallerySection() {
  const { portfolio, t, navigate } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<'all' | GalleryCategory>('all');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered =
    activeCategory === 'all'
      ? portfolio.gallery
      : portfolio.gallery.filter((p) => p.category === activeCategory);

  return (
    <section
      id="galerie"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
              {t.sections.galleryKicker}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
              {t.sections.galleryTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.sections.gallerySubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Camera className="h-3.5 w-3.5 text-[#C8A45D]" />
            <span>Gérer les photos (Admin)</span>
          </button>
        </div>

        {/* Category filter bar */}
        <div className="mt-8 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#C8A45D] text-[#0B0B0D]'
                : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-[#C8A45D]'
            }`}
          >
            Toutes ({portfolio.gallery.length})
          </button>
          {(Object.keys(GALLERY_CATEGORY_LABELS) as GalleryCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#C8A45D] text-[#0B0B0D]'
                  : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-[#C8A45D]'
              }`}
            >
              {GALLERY_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#131317] p-12 text-center">
            <Camera className="mx-auto h-9 w-9 text-[#C8A45D]" />
            <h3 className="mt-4 text-base font-semibold text-[#0B0B0D] dark:text-white">
              Aucune photographie importée pour cette catégorie
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
              Afin de préserver votre identité authentique, aucune image n’est générée
              artificiellement. Importez vos propres photographies depuis le tableau de bord
              administrateur.
            </p>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#b8934b] cursor-pointer"
            >
              <span>Ajouter des photographies</span>
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((photo) => (
              <figure
                key={photo.id}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#131317]"
                onClick={() => setLightboxPhoto(photo)}
              >
                <div className="aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <img
                    src={photo.url}
                    alt={photo.caption || GALLERY_CATEGORY_LABELS[photo.category]}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="text-xs font-medium text-[#9E7B36] dark:text-[#C8A45D]">
                    {GALLERY_CATEGORY_LABELS[photo.category]}
                  </p>
                  <p className="mt-1 text-sm text-[#0B0B0D] dark:text-zinc-200">
                    {photo.caption || 'Photographie personnelle'}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0B0B0D]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Fermer la prévisualisation"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-[#C8A45D] hover:text-black cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.caption}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-full object-contain"
            />
            <div className="border-t border-zinc-800 p-4 text-white">
              <p className="text-xs text-[#C8A45D]">
                {GALLERY_CATEGORY_LABELS[lightboxPhoto.category]}
              </p>
              <p className="mt-1 text-sm">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function ContactSection() {
  const { portfolio, t } = usePortfolio();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: 'success_email' | 'saved_only' | 'error';
    text: string;
  } | null>(null);

  const whatsappDigits = (portfolio.contact.whatsapp || portfolio.contact.phone || '').replace(
    /[^\d]/g,
    ''
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitState(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, subject, message }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        saved?: boolean;
        emailSent?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setSubmitState({
          type: 'error',
          text:
            data.error ||
            "L'envoi n'a pas pu aboutir. Veuillez vérifier vos informations ou me joindre directement par email ou WhatsApp.",
        });
        return;
      }

      if (data.emailSent) {
        setSubmitState({
          type: 'success_email',
          text: `Votre message a bien été envoyé par email à ${portfolio.contact.email} et enregistré dans ma messagerie.`,
        });
        setFullName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setSubmitState({
          type: 'saved_only',
          text: "Votre message a été enregistré dans la messagerie sécurisée du portfolio. Le relais d'envoi email automatique (Resend) n'étant pas encore configuré sur ce serveur, vous pouvez également confirmer votre prise de contact par email direct ou WhatsApp ci-contre.",
        });
        setFullName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setSubmitState({
        type: 'error',
        text: 'Erreur réseau lors de la soumission du formulaire. Aucun message n’a été envoyé.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#FAFAFA] dark:bg-[#0E0E12] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.contactKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
            {t.sections.contactTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.sections.contactSubtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Coordonnées directes */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-7">
              <h3 className="font-display text-2xl font-semibold text-[#0B0B0D] dark:text-white">
                {portfolio.contact.fullName}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#9E7B36] dark:text-[#C8A45D]">
                {portfolio.profile.titleFr}
              </p>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                  <div>
                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">Email professionnel</dt>
                    <dd>
                      <a
                        href={`mailto:${portfolio.contact.email}`}
                        className="font-medium text-[#0B0B0D] dark:text-zinc-100 hover:text-[#C8A45D]"
                      >
                        {portfolio.contact.email}
                      </a>
                    </dd>
                  </div>
                </div>

                {portfolio.contact.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                    <div>
                      <dt className="text-xs text-zinc-500 dark:text-zinc-400">Téléphone</dt>
                      <dd>
                        <a
                          href={`tel:${portfolio.contact.phone}`}
                          className="font-mono-tabular font-medium text-[#0B0B0D] dark:text-zinc-100 hover:text-[#C8A45D]"
                        >
                          {portfolio.contact.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                  <div>
                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">Localisation</dt>
                    <dd className="font-medium text-[#0B0B0D] dark:text-zinc-100">
                      {portfolio.contact.location}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                  <div>
                    <dt className="text-xs text-zinc-500 dark:text-zinc-400">Site web</dt>
                    <dd>
                      <a
                        href={portfolio.contact.website}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#0B0B0D] dark:text-zinc-100 hover:text-[#C8A45D]"
                      >
                        {portfolio.contact.website}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Bouton WhatsApp dynamique lorsque renseigné */}
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#C8A45D] px-4 py-3 text-sm font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.contactForm.whatsappDirect}</span>
                </a>
              )}

              {/* Réseaux sociaux configurés */}
              {(portfolio.contact.github ||
                portfolio.contact.linkedin ||
                portfolio.contact.tiktok ||
                portfolio.contact.otherSocial) && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-5 text-xs font-medium">
                  {portfolio.contact.github && (
                    <a
                      href={portfolio.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-[#C8A45D]"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {portfolio.contact.linkedin && (
                    <a
                      href={portfolio.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-[#C8A45D]"
                    >
                      <Linkedin className="h-4 w-4" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {portfolio.contact.tiktok && (
                    <a
                      href={portfolio.contact.tiktok}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-[#C8A45D]"
                    >
                      <span>TikTok</span>
                    </a>
                  )}
                  {portfolio.contact.otherSocial && (
                    <a
                      href={portfolio.contact.otherSocial}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-[#C8A45D]"
                    >
                      <span>Réseau</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Formulaire de contact fonctionnel */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-7 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullname"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {t.contactForm.fullName}
                  </label>
                  <input
                    id="contact-fullname"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: Amadou Diallo"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    {t.contactForm.email}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@entreprise.com"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {t.contactForm.subject}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Opportunité de recrutement, collaboration ou projet"
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {t.contactForm.message}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Décrivez votre besoin ou votre message..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[#FAFAFA] dark:bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#0B0B0D] dark:text-white focus:border-[#C8A45D] focus:outline-none"
                />
              </div>

              {submitState && (
                <div
                  role="status"
                  className={`rounded-xl border p-4 text-xs leading-relaxed ${
                    submitState.type === 'success_email'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : submitState.type === 'saved_only'
                        ? 'border-[#C8A45D]/50 bg-[#C8A45D]/10 text-zinc-800 dark:text-zinc-200'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {submitState.type === 'success_email' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A45D]" />
                    )}
                    <div className="space-y-2">
                      <p>{submitState.text}</p>
                      {submitState.type !== 'success_email' && (
                        <div className="flex flex-wrap gap-3 pt-1">
                          <a
                            href={`mailto:${portfolio.contact.email}`}
                            className="font-semibold text-[#9E7B36] dark:text-[#C8A45D] underline"
                          >
                            Écrire par email direct
                          </a>
                          {whatsappDigits && (
                            <a
                              href={`https://wa.me/${whatsappDigits}`}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-[#9E7B36] dark:text-[#C8A45D] underline"
                            >
                              Contacter sur WhatsApp
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C8A45D] px-6 py-3 text-sm font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b] cursor-pointer disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? t.contactForm.sending : t.contactForm.send}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
