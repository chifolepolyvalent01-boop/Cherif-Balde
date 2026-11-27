import { ArrowUpRight, Briefcase, Code2, FolderKanban, Globe2, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { ProjectItem, ProjectStatus } from '../types/portfolio.ts';

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const { t } = usePortfolio();
  const [imgFailed, setImgFailed] = useState(false);

  const statusText: Record<ProjectStatus, string> = {
    concept: t.status.concept,
    in_progress: t.status.in_progress,
    completed: t.status.completed,
    evolving: t.status.evolving,
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] transition-colors duration-200 hover:border-[#C8A45D]/60">
      {/* 4:3 Image Container with Zero-Broken-Image Fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {project.imageUrl && !imgFailed ? (
          <img
            src={project.imageUrl}
            alt={project.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 to-[#18181f] p-6 text-center">
            <FolderKanban className="h-8 w-8 text-[#C8A45D]" />
            <span className="font-display text-xl font-semibold text-white">{project.title}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium text-[#9E7B36] dark:text-[#C8A45D]">
          {statusText[project.status]}
        </p>

        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white">
          {project.title}
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>

        {/* Unboxed technologies list with typographic separators */}
        {project.technologies.length > 0 && (
          <p className="mt-5 border-t border-zinc-200 dark:border-zinc-800 pt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {project.technologies.join(' · ')}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8A45D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b] whitespace-nowrap shrink-0"
            >
              <span>Voir le projet</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8A45D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#b8934b] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Voir le projet</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}

          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5 text-[#C8A45D]" />
              <span>GitHub</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 transition-colors hover:border-[#C8A45D] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5 text-[#C8A45D]" />
              <span>Code source GitHub</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const { portfolio, t } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');

  const filtered =
    filter === 'all'
      ? portfolio.projects
      : portfolio.projects.filter((p) => p.status === filter);

  return (
    <section
      id="projets"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-[#FAFAFA] dark:bg-[#0E0E12] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
              {t.sections.projectsKicker}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
              {t.sections.projectsTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.sections.projectsSubtitle}
            </p>
          </div>

          {/* Interactive filter tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-1">
            {(
              [
                { id: 'all', label: 'Tous' },
                { id: 'concept', label: 'Concepts' },
                { id: 'in_progress', label: 'En cours' },
                { id: 'completed', label: 'Terminés' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#C8A45D] text-[#0B0B0D]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-[#0B0B0D] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Aucun projet dans cette catégorie pour le moment.
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} onSelect={setSelectedProject} />
            ))}
          </div>
        )}
      </div>

      {/* Modal de présentation détaillée du projet */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#131317] text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedProject.imageUrl && (
              <img
                src={selectedProject.imageUrl}
                alt={selectedProject.title}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
            )}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#C8A45D]">
                    {t.status[selectedProject.status]}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Fermer"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-[#C8A45D] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {selectedProject.description}
              </p>

              <p className="mt-4 text-xs text-zinc-400">
                Technologies : {selectedProject.technologies.join(' · ')}
              </p>

              <div className="mt-6 rounded-lg border border-zinc-800 bg-[#0B0B0D] p-4 text-xs text-zinc-400">
                {selectedProject.liveUrl || selectedProject.githubUrl ? (
                  <div className="flex flex-wrap gap-3">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#C8A45D] hover:underline"
                      >
                        <span>Visiter le site</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-white hover:underline"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Dépôt GitHub</span>
                      </a>
                    )}
                  </div>
                ) : (
                  <p>
                    Ce projet est actuellement présenté au stade de concept ou en cours de
                    structuration. Les liens de démonstration et du dépôt GitHub seront ajoutés dès
                    sa mise en ligne depuis le tableau de bord administrateur.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function ExperienceSection() {
  const { portfolio, t } = usePortfolio();

  return (
    <section
      id="experiences"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.experiencesKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl [text-wrap:balance]">
            {t.sections.experiencesTitle}
          </h2>
        </div>

        <div className="mt-12 space-y-8">
          {portfolio.experiences.map((exp) => (
            <article
              key={exp.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#131317] p-8"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 md:flex-row md:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#9E7B36] dark:text-[#C8A45D]">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>{exp.period}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold text-[#0B0B0D] dark:text-white">
                    {exp.role}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {exp.company} · {exp.location}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-7">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Missions principales
                  </h4>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {exp.missions.map((mission, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="font-mono-tabular text-xs font-semibold text-[#C8A45D] pt-0.5">
                          {String(i + 1).padStart(2, '0')}.
                        </span>
                        <span>{mission}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Qualités professionnelles développées
                  </h4>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {exp.highlights.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0D] px-3.5 py-2.5 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LanguagesSection() {
  const { portfolio, t } = usePortfolio();

  return (
    <section
      id="langues"
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-[#FAFAFA] dark:bg-[#0E0E12] py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9E7B36] dark:text-[#C8A45D]">
            {t.sections.languagesKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#0B0B0D] dark:text-white sm:text-4xl">
            {t.sections.languagesTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {portfolio.languages.map((language) => (
            <div
              key={language.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#131317] p-6"
            >
              <Globe2 className="h-4 w-4 text-[#C8A45D]" />
              <h3 className="mt-4 text-lg font-semibold text-[#0B0B0D] dark:text-white">
                {language.name}
              </h3>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                {language.proficiency}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
