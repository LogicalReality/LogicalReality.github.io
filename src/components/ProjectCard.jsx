import { ArrowUpRight } from 'lucide-react';
import { CURATED_PROJECTS } from '../config';
import { ScrambleText } from './ScrambleText';

function formatMonth(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * ProjectCard — Tarjeta de repositorio con descripción curada, badge destacado y enlace demo.
 */
export function ProjectCard({
  project,
  isFeatured,
  locale = 'es',
  scrambleSignal = 0,
  t,
  accentColor,
}) {
  const curated = CURATED_PROJECTS[project.name?.toLowerCase()];
  const fallbackDesc =
    !project.desc || project.desc === 'Sin descripción disponible.'
      ? t.projects.noDescription
      : project.desc;
  const description = curated?.desc?.[locale] || fallbackDesc;
  const highlight = curated?.highlight?.[locale] || null;

  const updatedLabel = formatMonth(project.updatedAt);
  const topics = Array.isArray(project.topics) ? project.topics.slice(0, 3) : [];

  return (
    <article className="surface-card surface-card-interactive rounded-xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 min-w-0"
          >
            <h3 className="font-mono text-base font-semibold text-zinc-100 group-hover:text-white truncate">
              <span style={{ color: accentColor }} aria-hidden="true">
                /
              </span>
              <ScrambleText text={project.name} signal={scrambleSignal} />
            </h3>
            <ArrowUpRight
              className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 transition-colors shrink-0"
              aria-hidden="true"
            />
          </a>

          {isFeatured && (
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/[0.05] border border-white/10 text-zinc-200 shrink-0">
              {t.projects.featuredBadge}
            </span>
          )}
        </div>

        <p
          className={`text-sm text-zinc-400 leading-relaxed ${
            isFeatured ? 'line-clamp-3' : 'line-clamp-2'
          }`}
        >
          <ScrambleText text={description} signal={scrambleSignal} />
        </p>

        {highlight && (
          <p className="font-mono text-[11px] text-zinc-300/90">
            <ScrambleText text={highlight} signal={scrambleSignal} />
          </p>
        )}

        {topics.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {topics.map((topic) => (
              <li
                key={topic}
                className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.03] text-zinc-400 border border-white/[0.05]"
              >
                {topic}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.06] text-xs font-mono text-zinc-400">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: accentColor }}
            />
            {project.lang}
          </span>
          <span title={t.projects.starsLabel}>★ {project.stars}</span>
          {updatedLabel && <span className="text-zinc-500">{updatedLabel}</span>}
        </div>

        <div className="flex items-center gap-2">
          {project.homepage && (
            <a
              href={project.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 hover:text-white border border-white/10 transition-colors"
            >
              <span>{t.projects.liveDemo}</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-zinc-100 transition-colors px-1.5 py-1"
          >
            {t.projects.sourceCode}
          </a>
        </div>
      </div>
    </article>
  );
}
