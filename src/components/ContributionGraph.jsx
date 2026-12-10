import { memo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useContributions } from '../hooks/useContributions';
import { GITHUB_USERNAME, PROFILE } from '../config';
import { ScrambleText } from './ScrambleText';

const WEEKS_TO_SHOW = 52;
const DAYS_PER_WEEK = 7;
const INTENSITY_ALPHAS = [0.08, 0.25, 0.45, 0.72, 1];

const SKELETON_WEEKS = Array.from({ length: WEEKS_TO_SHOW }, (_, w) =>
  Array.from({ length: DAYS_PER_WEEK }, (_, d) => `${w}-${d}`)
);

function getCellStyle(level) {
  const alpha = INTENSITY_ALPHAS[level] ?? INTENSITY_ALPHAS[0];
  return { backgroundColor: `rgb(var(--accent-rgb) / ${alpha})` };
}

/**
 * ContributionGraph — Mapa anual de contribuciones (52 semanas × 7 días) con lectura interactiva.
 */
export const ContributionGraph = memo(function ContributionGraph({
  t,
  accentColor,
  scrambleSignal = 0,
}) {
  const { weeks, loading, error, total } = useContributions(
    GITHUB_USERNAME,
    WEEKS_TO_SHOW
  );
  const [activeDay, setActiveDay] = useState(null);

  const formatDayDetail = (day) => {
    if (!day) return t.activity.hoverDefault;
    const template =
      day.count === 1 ? t.activity.dayDetailSingular : t.activity.dayDetail;
    return template
      .replace('{date}', day.date)
      .replace('{count}', String(day.count));
  };

  const weekdaySlots = [
    '',
    t.activity.weekdays[0],
    '',
    t.activity.weekdays[1],
    '',
    t.activity.weekdays[2],
    '',
  ];

  return (
    <section id="activity" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p
            className="font-mono text-xs tracking-widest uppercase"
            style={{ color: accentColor }}
          >
            <ScrambleText text={t.activity.eyebrow} signal={scrambleSignal} />
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100 mt-1">
            <ScrambleText text={t.activity.title} signal={scrambleSignal} />
          </h2>
        </div>

        {!loading && !error && (
          <p className="font-mono text-xs text-zinc-400">
            {t.activity.yearSummary.replace('{total}', String(total))}
          </p>
        )}
      </div>

      <div className="surface-card rounded-xl p-5 space-y-4">
        {error ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-200">
                {t.activity.offlineTitle}
              </p>
              <p className="text-xs text-zinc-400">{t.activity.offlineHint}</p>
            </div>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs px-3.5 py-2 rounded-lg border border-white/10 text-zinc-200 hover:bg-white/[0.06] transition-colors self-start sm:self-auto shrink-0"
            >
              <span>{t.activity.viewGithub}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4 font-mono text-xs text-zinc-400 min-h-5">
              <span>
                {loading ? t.activity.syncing : formatDayDetail(activeDay)}
              </span>
            </div>

            <div className="flex items-start gap-2">
              <div
                className="hidden sm:flex flex-col gap-1 text-[10px] font-mono text-zinc-500 pr-1 select-none shrink-0"
                aria-hidden="true"
              >
                {weekdaySlots.map((label, idx) => (
                  <span key={idx} className="h-3 leading-3">
                    {label}
                  </span>
                ))}
              </div>

              {loading ? (
                <div className="flex gap-1 overflow-x-auto pb-2 terminal-scroll flex-1">
                  {SKELETON_WEEKS.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1 shrink-0">
                      {week.map((cellKey) => (
                        <div
                          key={cellKey}
                          className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[2px] animate-pulse"
                          style={getCellStyle(0)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="flex gap-1 overflow-x-auto pb-2 terminal-scroll flex-1"
                  onMouseLeave={() => setActiveDay(null)}
                >
                  {weeks.map((week, wIdx) => (
                    <div
                      key={week[0]?.date ?? wIdx}
                      className="flex flex-col gap-1 shrink-0"
                    >
                      {week.map((day) => (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setActiveDay(day)}
                          onFocus={() => setActiveDay(day)}
                          onBlur={() => setActiveDay(null)}
                          aria-label={formatDayDetail(day)}
                          className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[2px] border-0 p-0 cursor-default transition-transform hover:scale-125 focus:scale-125"
                          style={getCellStyle(day.level)}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.06] font-mono text-[11px] text-zinc-500">
              <span>
                github.com/{GITHUB_USERNAME} · {t.activity.windowLabel}
              </span>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span>{t.activity.less}</span>
                {INTENSITY_ALPHAS.map((alpha, idx) => (
                  <span
                    key={idx}
                    className="w-2.5 h-2.5 rounded-[2px] inline-block"
                    style={{
                      backgroundColor: `rgb(var(--accent-rgb) / ${alpha})`,
                    }}
                  />
                ))}
                <span>{t.activity.more}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
});
