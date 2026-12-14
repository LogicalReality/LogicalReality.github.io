import { describe, it, expect } from 'vitest';
import {
  filterAndSortProjects,
  getAvailableLanguages,
  paginateProjects,
  splitFeaturedProjects,
} from '../../utils/projects';

const MOCK_REPOS = [
  {
    id: 1,
    name: 'gamepad-sleep',
    lang: 'Python',
    stars: 0,
    desc: 'Sin descripción disponible.',
    topics: [],
  },
  {
    id: 2,
    name: 'LogicalReality',
    lang: 'Plain Text',
    stars: 0,
    desc: 'Profile README.md',
    topics: [],
  },
  {
    id: 3,
    name: 'md2kindle',
    lang: 'Python',
    stars: 1,
    desc: 'Pipeline de manga para Kindle',
    topics: ['manga', 'mangadex'],
  },
  {
    id: 4,
    name: 'LogicalReality.github.io',
    lang: 'JavaScript',
    stars: 0,
    desc: 'LogicalReality OS web interface',
    topics: ['react', 'vite'],
  },
  {
    id: 5,
    name: 'PESync',
    lang: 'Python',
    stars: 1,
    desc: 'Backup de emulador',
    topics: [],
  },
];

describe('projects utils', () => {
  describe('getAvailableLanguages', () => {
    it('retorna lenguajes únicos excluyendo repos ocultos', () => {
      const langs = getAvailableLanguages(MOCK_REPOS, ['LogicalReality']);
      expect(langs).toEqual(['JavaScript', 'Python']);
    });

    it('ordena Plain Text al final cuando existe en repos visibles', () => {
      const langs = getAvailableLanguages(MOCK_REPOS, []);
      expect(langs).toEqual(['JavaScript', 'Python', 'Plain Text']);
    });
  });

  describe('filterAndSortProjects', () => {
    const featuredNames = ['md2kindle', 'PESync'];
    const excludeNames = ['LogicalReality'];

    it('excluye repos ocultos y coloca los destacados primero en orden definido', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual([
        'md2kindle',
        'PESync',
        'gamepad-sleep',
        'LogicalReality.github.io',
      ]);
    });

    it('filtra por lenguaje seleccionado', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        language: 'JavaScript',
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual(['LogicalReality.github.io']);
    });

    it('filtra por destacados únicamente', () => {
      const result = filterAndSortProjects(MOCK_REPOS, {
        featuredOnly: true,
        featuredNames,
        excludeNames,
      });

      expect(result.map((r) => r.name)).toEqual(['md2kindle', 'PESync']);
    });

    it('filtra por búsqueda libre sobre nombre, descripción y topics', () => {
      const byTopic = filterAndSortProjects(MOCK_REPOS, {
        query: 'mangadex',
        featuredNames,
        excludeNames,
      });
      expect(byTopic.map((r) => r.name)).toEqual(['md2kindle']);

      const byDesc = filterAndSortProjects(MOCK_REPOS, {
        query: 'emulador',
        featuredNames,
        excludeNames,
      });
      expect(byDesc.map((r) => r.name)).toEqual(['PESync']);
    });

    it('excluye forks cuando excludeForks es true', () => {
      const withFork = [
        ...MOCK_REPOS,
        {
          id: 99,
          name: 'forked-rust-tool',
          lang: 'Rust',
          stars: 5,
          desc: 'Fork',
          topics: [],
          isFork: true,
        },
      ];

      expect(
        getAvailableLanguages(withFork, excludeNames, { excludeForks: true })
      ).toEqual(['JavaScript', 'Python']);

      const filtered = filterAndSortProjects(withFork, {
        featuredNames,
        excludeNames,
        excludeForks: true,
      });
      expect(filtered.map((r) => r.name)).not.toContain('forked-rust-tool');

      const withFeaturedFork = filterAndSortProjects(withFork, {
        featuredNames: [...featuredNames, 'forked-rust-tool'],
        excludeNames,
        excludeForks: true,
      });
      expect(withFeaturedFork.map((r) => r.name)).toContain('forked-rust-tool');
      expect(
        getAvailableLanguages(withFork, excludeNames, {
          excludeForks: true,
          featuredNames: [...featuredNames, 'forked-rust-tool'],
        })
      ).toEqual(['JavaScript', 'Python', 'Rust']);
    });

    it('ordena por última fecha de modificación (updatedAt descendente)', () => {
      const datedRepos = [
        { id: 1, name: 'md2kindle', lang: 'Python', updatedAt: '2026-05-25T00:00:00Z' },
        { id: 2, name: 'PESync', lang: 'Python', updatedAt: '2026-08-18T00:00:00Z' },
        { id: 3, name: 'LogicalReality.github.io', lang: 'JavaScript', updatedAt: '2026-12-10T00:00:00Z' },
      ];

      const sorted = filterAndSortProjects(datedRepos, {
        featuredNames: ['md2kindle', 'PESync'],
        excludeNames,
      });

      expect(sorted.map((r) => r.name)).toEqual([
        'LogicalReality.github.io',
        'PESync',
        'md2kindle',
      ]);
    });

    it('ordena por estrellas descendente y desempata por fecha cuando sortBy es stars', () => {
      const repos = [
        { id: 1, name: 'LogicalReality.github.io', lang: 'JavaScript', stars: 0, updatedAt: '2026-12-10T00:00:00Z' },
        { id: 2, name: 'md2kindle', lang: 'Python', stars: 1, updatedAt: '2026-05-25T00:00:00Z' },
        { id: 3, name: 'PESync', lang: 'Python', stars: 1, updatedAt: '2026-08-18T00:00:00Z' },
        { id: 4, name: 'popular', lang: 'Python', stars: 5, updatedAt: '2025-01-01T00:00:00Z' },
      ];

      const sorted = filterAndSortProjects(repos, {
        sortBy: 'stars',
        excludeNames,
      });

      expect(sorted.map((r) => r.name)).toEqual([
        'popular',
        'PESync',
        'md2kindle',
        'LogicalReality.github.io',
      ]);
    });
  });

  describe('splitFeaturedProjects', () => {
    it('separa los repositorios destacados del resto', () => {
      const ordered = filterAndSortProjects(MOCK_REPOS, {
        featuredNames: ['md2kindle', 'PESync'],
        excludeNames: ['LogicalReality'],
      });
      const { featured, others } = splitFeaturedProjects(ordered, [
        'md2kindle',
        'PESync',
      ]);

      expect(featured.map((r) => r.name)).toEqual(['md2kindle', 'PESync']);
      expect(others.map((r) => r.name)).toEqual([
        'gamepad-sleep',
        'LogicalReality.github.io',
      ]);
    });
  });

  describe('paginateProjects', () => {
    it('pagina correctamente y ajusta páginas fuera de rango', () => {
      const items = [1, 2, 3, 4, 5, 6];
      expect(paginateProjects(items, 1, 4)).toEqual({
        items: [1, 2, 3, 4],
        page: 1,
        totalPages: 2,
        totalItems: 6,
      });
      expect(paginateProjects(items, 2, 4)).toEqual({
        items: [5, 6],
        page: 2,
        totalPages: 2,
        totalItems: 6,
      });
      expect(paginateProjects(items, 99, 4).page).toBe(2);
      expect(paginateProjects([], 1, 4)).toEqual({
        items: [],
        page: 1,
        totalPages: 1,
        totalItems: 0,
      });
    });
  });
});
