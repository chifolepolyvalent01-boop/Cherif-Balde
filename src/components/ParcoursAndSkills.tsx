import { ExternalLink, FileText, GraduationCap, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { EducationItem, SkillCategory } from '../types/portfolio.ts';

export function EducationSection() {
  const { portfolio, t } = usePortfolio();
  const [previewCert, setPreviewCert] = useState<EducationItem | null>(null);

  const validatedOrInProgress = portfolio.education.filter((e) => e.status !== 'planned');
  const planned = portfolio.education.filter((e) => e.status === 'planned');

  const getStatusLabel = (status: EducationItem['status']) => {
    if (status === 'validated') return t.status.validated;
    if (status === 'in_progress') return t.status.in_progress;
    return t.status.planned;
  };

  return (
    <section
      id="parcours"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-[#FAFAFA] dark:bg-[#0E0E12] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.educationKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
            {t.sections.educationTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.sections.educationSubtitle}
          </p>
        </div>

        {/* Chronologie des diplômes obtenus et formation en cours */}
        <div className="mt-14 space-y-6">
          {validatedOrInProgress.map((item, idx) => (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6 transition-colors hover:border-[#C8A45D]/50 md:grid-cols-12 md:items-center md:gap-8"
            >
              <div className="md:col-span-3">
                <p className="font-mono-tabular text-lg font-medium text-[#9E7B36] dark:text-[#C8A45D]">
                  {item.period}
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {String(idx + 1).padStart(2, '0')}. {getStatusLabel(item.status)}
                </p>
              </div>

              <div className="md:col-span-6">
                <h3 className="text-base font-semibold text-[#0B0B0D] dark:text-white sm:text-lg">
                  {item.degree}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.institution}
                  <span aria-hidden="true" className="mx-2 text-[#C8A45D]">
                    ·
                  </span>
                  <span>{item.location}</span>
                </p>
                {item.description && (
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-start md:col-span-3 md:justify-end">
                {item.certificateUrl ? (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(item)}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] hover:text-[#9E7B36] dark:hover:text-[#C8A45D] cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#C8A45D]" />
                    <span>Voir attestation</span>
                  </button>
                ) : (
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    {item.status === 'validated' ? 'Diplôme obtenu' : 'En cours'}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Distinction claire pour les formations envisagées */}
        {planned.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              <GraduationCap className="h-4 w-4 text-[#C8A45D]" />
              <span>Poursuite d’études envisagée</span>
            </h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {planned.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-dashed border-[#C8A45D]/50 bg-[#C8A45D]/5 dark:bg-[#C8A45D]/[0.04] p-6"
                >
                  <div className="flex items-center justify-between gap-4 text-xs text-[#9E7B36] dark:text-[#C8A45D]">
                    <span className="font-mono-tabular font-medium">{item.period}</span>
                    <span>{t.status.planned}</span>
                  </div>
                  <h4 className="mt-3 text-base font-semibold text-[#0B0B0D] dark:text-white">
                    {item.degree}
                  </h4>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                    {item.institution} · {item.location}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal de prévisualisation de certificat / attestation */}
      {previewCert && previewCert.certificateUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#131317] p-6 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <p className="text-xs text-[#C8A45D]">{previewCert.period}</p>
                <h3 className="mt-1 text-lg font-semibold">{previewCert.degree}</h3>
                <p className="text-xs text-zinc-400">
                  {previewCert.certificateName || previewCert.institution}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewCert.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#C8A45D]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Ouvrir</span>
                </a>
                <button
                  type="button"
                  aria-label="Fermer"
                  onClick={() => setPreviewCert(null)}
                  className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {previewCert.certificateType === 'pdf' ? (
              <iframe
                title={previewCert.degree}
                src={previewCert.certificateUrl}
                className="h-[65vh] w-full rounded-lg border border-zinc-800 bg-white"
              />
            ) : (
              <img
                src={previewCert.certificateUrl}
                alt={previewCert.degree}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full rounded-lg object-contain"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function SkillsSection() {
  const { portfolio, t } = usePortfolio();

  const categories: { key: SkillCategory; title: string }[] = [
    { key: 'web', title: t.skillCategories.web },
    { key: 'multimedia', title: t.skillCategories.multimedia },
    { key: 'tools', title: t.skillCategories.tools },
  ];

  return (
    <section
      id="competences"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.skillsKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
            {t.sections.skillsTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.sections.skillsSubtitle}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {categories.map((cat) => {
            const items = portfolio.skills.filter((s) => s.category === cat.key);
            return (
              <div
                key={cat.key}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#131317] p-6"
              >
                <h3 className="border-b border-zinc-200 dark:border-zinc-800 pb-4 text-base font-semibold text-[#0B0B0D] dark:text-white">
                  {cat.title}
                </h3>

                <ul className="mt-5 space-y-4">
                  {items.map((skill) => {
                    const hasLevel = typeof skill.level === 'number';
                    return (
                      <li key={skill.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                            {skill.name}
                          </span>
                          <span className="font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
                            {hasLevel
                              ? skill.levelNote
                                ? `${skill.levelNote} · ${skill.level}%`
                                : `${skill.level}%`
                              : skill.levelNote || 'À définir'}
                          </span>
                        </div>

                        <div
                          aria-label={`Niveau pour ${skill.name}`}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                        >
                          {hasLevel ? (
                            <div
                              className="h-full rounded-full bg-[#C8A45D] transition-all duration-300"
                              style={{ width: `${skill.level}%` }}
                            />
                          ) : (
                            <div className="h-full w-0" />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
