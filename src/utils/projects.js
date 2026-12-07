/**
 * projects.js — Funciones puras para filtrar y ordenar repositorios de GitHub.
 */

/**
 * Obtiene la lista ordenada de lenguajes únicos presentes en los repositorios visibles.
 *
 * @param {Array} projects
 * @param {string[]} [excludeNames=[]]
 * @returns {string[]}
 */
export function getAvailableLanguages(projects, excludeNames = []) {
  if (!Array.isArray(projects)) return [];

  const excludeSet = new Set(
    excludeNames.map((name) => String(name).toLowerCase())
  );
  const langSet = new Set();

  for (const project of projects) {
    if (!project || !project.name) continue;
    if (excludeSet.has(project.name.toLowerCase())) continue;
    if (project.lang) {
      langSet.add(project.lang);
    }
  }

  return Array.from(langSet).sort((a, b) => {
    if (a === 'Plain Text') return 1;
    if (b === 'Plain Text') return -1;
    return a.localeCompare(b);
  });
}

/**
 * Filtra repositorios por visibilidad, estado destacado, lenguaje y búsqueda,
 * ordenando primero los destacados según el orden definido en featuredNames.
 *
 * @param {Array} projects
 * @param {Object} [options]
 * @param {string} [options.language='all']
 * @param {boolean} [options.featuredOnly=false]
 * @param {string} [options.query='']
 * @param {string[]} [options.featuredNames=[]]
 * @param {string[]} [options.excludeNames=[]]
 * @returns {Array}
 */
export function filterAndSortProjects(
  projects,
  {
    language = 'all',
    featuredOnly = false,
    query = '',
    featuredNames = [],
    excludeNames = [],
  } = {}
) {
  if (!Array.isArray(projects)) return [];

  const excludeSet = new Set(
    excludeNames.map((name) => String(name).toLowerCase())
  );
  const featuredOrder = new Map(
    featuredNames.map((name, index) => [String(name).toLowerCase(), index])
  );

  const normalizedLang = String(language || 'all').toLowerCase();
  const normalizedQuery = String(query || '').trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (!project || !project.name) return false;
    const lowerName = project.name.toLowerCase();

    if (excludeSet.has(lowerName)) return false;
    if (featuredOnly && !featuredOrder.has(lowerName)) return false;

    if (
      normalizedLang !== 'all' &&
      String(project.lang || '').toLowerCase() !== normalizedLang
    ) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = [
        project.name,
        project.desc || '',
        project.lang || '',
        ...(Array.isArray(project.topics) ? project.topics : []),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  return filtered
    .map((project, index) => ({ project, index }))
    .sort((a, b) => {
      const aKey = a.project.name.toLowerCase();
      const bKey = b.project.name.toLowerCase();
      const aFeatured = featuredOrder.has(aKey);
      const bFeatured = featuredOrder.has(bKey);

      if (aFeatured && bFeatured) {
        return featuredOrder.get(aKey) - featuredOrder.get(bKey);
      }
      if (aFeatured) return -1;
      if (bFeatured) return 1;
      return a.index - b.index;
    })
    .map(({ project }) => project);
}
