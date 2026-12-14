import { memo, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
} from 'lucide-react';
import { FEATURED_REPOS, HIDDEN_REPOS } from '../config';
import {
  filterAndSortProjects,
  getAvailableLanguages,
  paginateProjects,
  splitFeaturedProjects,
} from '../utils/projects';
import { ProjectCard } from './ProjectCard';
import { ScrambleText } from './ScrambleText';

const SKELETON_ITEMS = [1, 2, 3, 4];
const PAGE_SIZE = 4;

/**
 * ProjectList — Repositorios separados en Destacados y paginados, con filtros y búsqueda.
 */
export const ProjectList = memo(function ProjectList({
  projects,
  featuredNames = FEATURED_REPOS,
  loading,
  error,
  onRetry,
  locale = 'es',
  scrambleSignal = 0,
  t,
  accentColor,
}) {
  const [selectedLang, setSelectedLang] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('updated');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const availableLanguages = useMemo(
    () =>
      getAvailableLanguages(projects, HIDDEN_REPOS, {
        excludeForks: true,
        featuredNames,
      }),
    [projects, featuredNames]
  );

  const allVisibleProjects = useMemo(
    () =>
      filterAndSortProjects(projects, {
        featuredNames,
        excludeNames: HIDDEN_REPOS,
        excludeForks: true,
        sortBy,
      }),
    [projects, featuredNames, sortBy]
  );

  const filteredProjects = useMemo(
    () =>
      filterAndSortProjects(projects, {
        language: selectedLang,
        featuredOnly,
        query: searchQuery,
        featuredNames,
        excludeNames: HIDDEN_REPOS,
        excludeForks: true,
        sortBy,
      }),
    [projects, featuredNames, selectedLang, featuredOnly, searchQuery, sortBy]
  );

  const featuredSet = useMemo(
    () => new Set(featuredNames.map((name) => name.toLowerCase())),
    [featuredNames]
  );

  const isDefaultView =
    selectedLang === 'all' && !featuredOnly && searchQuery.trim() === '';

  const { featured, others } = useMemo(
    () => splitFeaturedProjects(allVisibleProjects, featuredNames),
    [allVisibleProjects, featuredNames]
  );

  const shouldSplitSections = isDefaultView && featured.length > 0;

  const paginatedList = useMemo(
    () =>
      paginateProjects(
        shouldSplitSections ? others : filteredProjects,
        currentPage,
        PAGE_SIZE
      ),
    [shouldSplitSections, others, filteredProjects, currentPage]
  );

  const handleSelectLang = (lang) => {
    setSelectedLang(lang);
    setCurrentPage(1);
  };

  const handleToggleFeatured = () => {
    setFeaturedOnly((prev) => !prev);
    setCurrentPage(1);
  };

  const handleSelectSort = (nextSort) => {
    setSortBy(nextSort);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedLang('all');
    setFeaturedOnly(false);
    setSearchQuery('');
    setCurrentPage(1);
  };

  const renderPagination = () => {
    if (paginatedList.totalPages <= 1) return null;

    const pageNumbers = Array.from(
      { length: paginatedList.totalPages },
      (_, idx) => idx + 1
    );

    return (
      <nav
        aria-label="Paginación de repositorios"
        className="flex flex-wrap items-center justify-between gap-3 pt-2"
      >
        <span className="font-mono text-xs text-zinc-500">
          {t.projects.pageLabel
            .replace('{page}', String(paginatedList.page))
            .replace('{total}', String(paginatedList.totalPages))}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage(Math.max(1, paginatedList.page - 1))}
            disabled={paginatedList.page <= 1}
            className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:bg-white/[0.06] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.projects.prevPage}</span>
          </button>

          {pageNumbers.map((num) => {
            const isCurrent = num === paginatedList.page;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setCurrentPage(num)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`font-mono text-xs w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                    : 'bg-white/[0.02] text-zinc-400 border-white/[0.08] hover:text-zinc-100 hover:bg-white/[0.06]'
                }`}
              >
                {num}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() =>
              setCurrentPage(
                Math.min(paginatedList.totalPages, paginatedList.page + 1)
              )
            }
            disabled={paginatedList.page >= paginatedList.totalPages}
            className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:bg-white/[0.06] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <span>{t.projects.nextPage}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </nav>
    );
  };

  return (
    <section id="projects" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p
            className="font-mono text-xs tracking-widest uppercase"
            style={{ color: accentColor }}
          >
            <ScrambleText text={t.projects.eyebrow} signal={scrambleSignal} />
          </p>
          <div className="flex items-center gap-3 mt-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
              <ScrambleText text={t.projects.title} signal={scrambleSignal} />
            </h2>
            {!loading && !error && (
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-zinc-400">
                  {filteredProjects.length} / {allVisibleProjects.length}
                </span>
                {onRetry && (
                  <button
                    id="refresh-repos-btn"
                    type="button"
                    onClick={onRetry}
                    title={t.projects.refresh}
                    aria-label={t.projects.refresh}
                    className="p-1 rounded-md border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {!loading && !error && allVisibleProjects.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t.projects.searchPlaceholder}
              aria-label={t.projects.searchLabel}
              className="w-full pl-9 pr-3 py-2 rounded-lg text-xs font-mono bg-[var(--surface)] border border-white/[0.08] text-zinc-100 placeholder:text-zinc-500 focus:border-white/20 outline-none transition-colors"
            />
          </div>
        )}
      </div>

      {!loading && !error && allVisibleProjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="featured-filter-btn"
            type="button"
            onClick={handleToggleFeatured}
            aria-pressed={featuredOnly}
            className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              featuredOnly
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-medium'
                : 'bg-white/[0.02] text-zinc-400 border-white/[0.08] hover:text-zinc-100 hover:bg-white/[0.05]'
            }`}
          >
            {t.projects.featuredToggle}
          </button>

          <span className="h-4 w-px bg-white/10 mx-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => handleSelectLang('all')}
            aria-pressed={selectedLang === 'all'}
            className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              selectedLang === 'all'
                ? 'bg-white/[0.1] text-zinc-100 border-white/20 font-medium'
                : 'bg-white/[0.02] text-zinc-400 border-white/[0.08] hover:text-zinc-100 hover:bg-white/[0.05]'
            }`}
          >
            {t.projects.allLanguages}
          </button>

          {availableLanguages.map((lang) => {
            const isSelected = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleSelectLang(lang)}
                aria-pressed={isSelected}
                className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-white/[0.1] text-zinc-100 border-white/20 font-medium'
                    : 'bg-white/[0.02] text-zinc-400 border-white/[0.08] hover:text-zinc-100 hover:bg-white/[0.05]'
                }`}
              >
                {lang}
              </button>
            );
          })}

          <div
            role="group"
            aria-label={t.projects.sortLabel}
            className="sm:ml-auto inline-flex items-center rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5"
          >
            <button
              id="sort-updated-btn"
              type="button"
              onClick={() => handleSelectSort('updated')}
              aria-pressed={sortBy === 'updated'}
              className={`font-mono text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                sortBy === 'updated'
                  ? 'bg-white/[0.1] text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {t.projects.sortDate}
            </button>
            <button
              id="sort-stars-btn"
              type="button"
              onClick={() => handleSelectSort('stars')}
              aria-pressed={sortBy === 'stars'}
              className={`font-mono text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                sortBy === 'stars'
                  ? 'bg-white/[0.1] text-zinc-100 font-medium'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {t.projects.sortStars}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          aria-label={t.projects.loading}
        >
          {SKELETON_ITEMS.map((item) => (
            <div
              key={item}
              className="surface-card rounded-xl p-5 h-44 animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-4 w-36 rounded bg-white/[0.06]" />
                <div className="h-3 w-full rounded bg-white/[0.04]" />
                <div className="h-3 w-2/3 rounded bg-white/[0.04]" />
              </div>
              <div className="h-3 w-24 rounded bg-white/[0.05]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="surface-card rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-sm text-zinc-300">
            <AlertCircle
              className="w-4 h-4 mt-0.5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-zinc-100">
                {t.projects.errorTitle}
              </p>
              <p className="text-xs font-mono text-zinc-400 mt-1">{error}</p>
            </div>
          </div>
          {onRetry && (
            <button
              id="retry-repos-btn"
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono rounded-lg border border-white/10 text-zinc-200 hover:bg-white/[0.06] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {t.projects.retry}
            </button>
          )}
        </div>
      ) : allVisibleProjects.length === 0 ? (
        <div className="surface-card rounded-xl p-8 text-center text-sm text-zinc-400">
          {t.projects.emptyAll}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="surface-card rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-zinc-400">{t.projects.emptyFiltered}</p>
          <button
            id="clear-filters-btn"
            type="button"
            onClick={clearFilters}
            className="font-mono text-xs px-3.5 py-1.5 rounded-lg border border-white/10 text-zinc-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            {t.projects.clearFilters}
          </button>
        </div>
      ) : shouldSplitSections ? (
        <div className="space-y-8">
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
              {t.projects.featuredHeading} ({featured.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featured.map((project) => (
                <ProjectCard
                  key={project.id ?? project.name}
                  project={project}
                  isFeatured
                  locale={locale}
                  scrambleSignal={scrambleSignal}
                  t={t}
                  accentColor={accentColor}
                />
              ))}
            </div>
          </div>

          {others.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-white/[0.06]">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                {t.projects.othersHeading} ({others.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedList.items.map((project) => (
                  <ProjectCard
                    key={project.id ?? project.name}
                    project={project}
                    isFeatured={false}
                    locale={locale}
                    scrambleSignal={scrambleSignal}
                    t={t}
                    accentColor={accentColor}
                  />
                ))}
              </div>
              {renderPagination()}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedList.items.map((project) => (
              <ProjectCard
                key={project.id ?? project.name}
                project={project}
                isFeatured={featuredSet.has(project.name.toLowerCase())}
                locale={locale}
                scrambleSignal={scrambleSignal}
                t={t}
                accentColor={accentColor}
              />
            ))}
          </div>
          {renderPagination()}
        </div>
      )}
    </section>
  );
});
