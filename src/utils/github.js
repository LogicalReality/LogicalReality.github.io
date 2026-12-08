/**
 * github.js — Transformaciones puras para datos de la API de GitHub y contribuciones.
 */

export const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/**
 * Normaliza la respuesta cruda de repositorios de la REST API de GitHub.
 *
 * @param {Array} rawRepos
 */
export function formatGitHubRepos(rawRepos) {
  if (!Array.isArray(rawRepos)) return [];

  return rawRepos.map((repo) => ({
    id: repo.id,
    name: repo.name,
    lang: repo.language || 'Plain Text',
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    desc: repo.description || 'Sin descripción disponible.',
    url: repo.html_url,
    homepage: repo.homepage || '',
    topics: Array.isArray(repo.topics) ? repo.topics : [],
    updatedAt: repo.pushed_at || repo.updated_at || null,
    isFork: Boolean(repo.fork),
  }));
}

function normalizeContributionDay(day) {
  const count = day.count ?? day.contributionCount ?? 0;
  const level =
    typeof day.level === 'number'
      ? Math.max(0, Math.min(4, day.level))
      : (LEVEL_MAP[day.contributionLevel] ?? 0);

  return {
    date: day.date,
    count,
    level,
  };
}

function groupDaysIntoWeeks(flatDays) {
  const weeks = [];
  let currentWeek = [];

  for (const rawDay of flatDays) {
    if (!rawDay || !rawDay.date) continue;
    const normalized = normalizeContributionDay(rawDay);
    const weekday = new Date(`${normalized.date}T00:00:00Z`).getUTCDay();

    if (weekday === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }

    currentWeek.push(normalized);

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  return weeks;
}

/**
 * Transforma respuestas de contribuciones tanto en formato semanal (deno.dev / GraphQL)
 * como en formato plano (github-contributions-api.jogruber.de/v4).
 *
 * @param {Object} rawData
 * @param {number} [weeksToShow=52]
 */
export function transformContributions(rawData, weeksToShow = 52) {
  const rawContributions = Array.isArray(rawData?.contributions)
    ? rawData.contributions
    : [];

  let allWeeks = [];
  if (rawContributions.length > 0) {
    if (Array.isArray(rawContributions[0])) {
      allWeeks = rawContributions.map((week) =>
        Array.isArray(week) ? week.map(normalizeContributionDay) : []
      );
    } else {
      allWeeks = groupDaysIntoWeeks(rawContributions);
    }
  }

  const weeks = weeksToShow > 0 ? allWeeks.slice(-weeksToShow) : [];
  const days = weeks.flat();

  const totalFromObject =
    typeof rawData?.total?.lastYear === 'number'
      ? rawData.total.lastYear
      : undefined;

  const total =
    totalFromObject ??
    rawData?.totalContributions ??
    days.reduce((sum, day) => sum + day.count, 0);

  return {
    weeks,
    days,
    total,
  };
}
