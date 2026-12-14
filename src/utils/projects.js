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
export function getAvailableLanguages(
  projects,
  excludeNames = [],
  { excludeForks = false, featuredNames = [] } = {}
) {
  if (!Array.isArray(projects)) return [];

  const excludeSet = new Set(
    excludeNames.map((name) => String(name).toLowerCase())
  );
  const featuredSet = new Set(
    featuredNames.map((name) => String(name).toLowerCase())
  );
  const langSet = new Set();

  for (const project of projects) {
    if (!project || !project.name) continue;
    const lowerName = project.name.toLowerCase();
    if (excludeSet.has(lowerName)) continue;
    if (excludeForks && project.isFork && !featuredSet.has(lowerName)) continue;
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
 * @param {boolean} [options.excludeForks=false]
 * @param {'updated'|'stars'} [options.sortBy='updated']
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
    excludeForks = false,
    sortBy = 'updated',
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
    const isFeatured = featuredOrder.has(lowerName);
    if (excludeForks && project.isFork && !isFeatured) return false;
    if (featuredOnly && !isFeatured) return false;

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

  const getUpdatedTimestamp = (project) => {
    if (!project?.updatedAt) return 0;
    const ts = Date.parse(project.updatedAt);
    return Number.isNaN(ts) ? 0 : ts;
  };

  return filtered
    .map((project, index) => ({
      project,
      index,
      updatedTs: getUpdatedTimestamp(project),
    }))
    .sort((a, b) => {
      if (sortBy === 'stars') {
        const starDiff = (b.project.stars ?? 0) - (a.project.stars ?? 0);
        if (starDiff !== 0) {
          return starDiff;
        }
      }

      if (a.updatedTs !== b.updatedTs) {
        return b.updatedTs - a.updatedTs;
      }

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

/**
 * Separa los repositorios destacados del resto manteniendo su orden.
 *
 * @param {Array} projects
 * @param {string[]} [featuredNames=[]]
 * @returns {{ featured: Array, others: Array }}
 */
export function splitFeaturedProjects(projects, featuredNames = []) {
  if (!Array.isArray(projects)) return { featured: [], others: [] };

  const featuredSet = new Set(
    featuredNames.map((name) => String(name).toLowerCase())
  );

  const featured = [];
  const others = [];

  for (const project of projects) {
    if (!project || !project.name) continue;
    if (featuredSet.has(project.name.toLowerCase())) {
      featured.push(project);
    } else {
      others.push(project);
    }
  }

  return { featured, others };
}

/**
 * Pagina un arreglo de proyectos de forma segura.
 *
 * @param {Array} items
 * @param {number} [page=1]
 * @param {number} [pageSize=4]
 * @returns {{ items: Array, page: number, totalPages: number, totalItems: number }}
 */
export function paginateProjects(items, page = 1, pageSize = 4) {
  const list = Array.isArray(items) ? items : [];
  const size = Math.max(1, Number(pageSize) || 4);
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * size;

  return {
    items: list.slice(start, start + size),
    page: safePage,
    totalPages,
    totalItems,
  };
}
