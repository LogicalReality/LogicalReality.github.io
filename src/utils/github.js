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
 * @returns {Array<{
 *   id: number|string,
 *   name: string,
 *   lang: string,
 *   stars: number,
 *   forks: number,
 *   desc: string,
 *   url: string,
 *   homepage: string,
 *   topics: string[],
 *   updatedAt: string|null,
 *   isFork: boolean
 * }>}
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

/**
 * Transforma la respuesta del proxy de contribuciones preservando columnas (semanas)
 * y días para renderizar la grilla real de 7 filas × N columnas.
 *
 * @param {Object} rawData
 * @param {number} [weeksToShow=12]
 * @returns {{
 *   weeks: Array<Array<{ date: string, count: number, level: number }>>,
 *   days: Array<{ date: string, count: number, level: number }>,
 *   total: number
 * }}
 */
export function transformContributions(rawData, weeksToShow = 12) {
  const allWeeks = Array.isArray(rawData?.contributions)
    ? rawData.contributions
    : [];

  const recentWeeks = weeksToShow > 0 ? allWeeks.slice(-weeksToShow) : [];

  const weeks = recentWeeks.map((week) =>
    Array.isArray(week)
      ? week.map((day) => ({
          date: day.date,
          count: day.contributionCount ?? 0,
          level: LEVEL_MAP[day.contributionLevel] ?? 0,
        }))
      : []
  );

  const days = weeks.flat();

  return {
    weeks,
    days,
    total: rawData?.totalContributions ?? 0,
  };
}
